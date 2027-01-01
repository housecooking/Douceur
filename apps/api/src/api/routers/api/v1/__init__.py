from fastapi import HTTPException, Request, params, status
from mistralai_capabilities.apps.tokens import token_from


def require_caller(request: Request) -> None:
    if not token_from(request.headers):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Passer par la passerelle de l’application",
        )


dependencies: tuple[params.Depends, ...] = (params.Depends(require_caller),)
