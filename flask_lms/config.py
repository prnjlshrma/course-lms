"""
Flask LMS Configuration
MySQL (via SQLAlchemy) — switch DATABASE_URL to mysql+pymysql:// for production MySQL.
For development on Replit, SQLite is used as a drop-in replacement.
"""
import os


class Config:
    # Secret key for JWT signing
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-production")

    # Database — defaults to SQLite (MySQL-compatible via SQLAlchemy).
    # For MySQL, set: DATABASE_URL=mysql+pymysql://user:pass@host/dbname
    DATABASE_URL = os.environ.get(
        "LMS_DATABASE_URL",
        "sqlite:///flask_lms.db"
    )
    SQLALCHEMY_DATABASE_URI = DATABASE_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }

    # JWT
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-secret-change-in-production")
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours in seconds

    # CORS — allow the Vite dev server and the Replit proxy
    CORS_ORIGINS = ["*"]

    # Port — read from environment (Replit injects PORT)
    PORT = int(os.environ.get("PORT", 8080))
