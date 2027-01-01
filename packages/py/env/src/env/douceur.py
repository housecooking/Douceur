from env._base import BaseEnv


class Env(BaseEnv):
    admin_emails: str = ""


env = Env()
