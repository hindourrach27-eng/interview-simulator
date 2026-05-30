from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Interview Simulator API"
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db_name: str = "interview_simulator"

    jwt_secret_key: str = "CHANGE_THIS_SECRET_KEY"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expires_minutes: int = 60

    hf_api_key: str = ""

    class Config:
        env_file = ".env"


settings = Settings()