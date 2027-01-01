from typing import Annotated

from env.douceur import env
from fastapi import Depends, HTTPException, status
from mistralai.client import models
from mistralai_capabilities.apps.caller import serving_token
from pydantic import BaseModel
from utils.mistral import caller_mistral_client


class Principal(BaseModel):
    id: str
    email: str | None = None
    is_admin: bool = False


async def current_user() -> Principal:
    token = serving_token()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Connexion requise"
        )
    try:
        client = caller_mistral_client(require_caller=True)
        response = await client.beta.users.whoami_async(
            security=models.UsersAPIWhoamiSecurity(bearer_user_context_auth=token)
        )
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Connexion invalide"
        ) from error
    principal = response.principal
    if principal.principal_type != "user":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Compte utilisateur requis"
        )
    email = principal.email if isinstance(principal.email, str) else None
    allowed = {
        item.strip().casefold() for item in env.admin_emails.split(",") if item.strip()
    }
    is_admin = bool(email and email.casefold() in allowed)
    return Principal(id=principal.id, email=email, is_admin=is_admin)


CurrentUser = Annotated[Principal, Depends(current_user)]


async def require_admin(user: CurrentUser) -> Principal:
    if not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Accès administrateur requis"
        )
    return user


AdminUser = Annotated[Principal, Depends(require_admin)]
