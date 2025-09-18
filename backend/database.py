from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

# Database URL - you can use SQLite for development or PostgreSQL for production
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./job_analyzer.db")

# Create engine with better error handling
try:
    if DATABASE_URL.startswith("sqlite"):
        engine = create_engine(
            DATABASE_URL,
            connect_args={"check_same_thread": False}
        )
    else:
        # PostgreSQL configuration
        engine = create_engine(
            DATABASE_URL,
            pool_pre_ping=True,
            pool_recycle=300,
            echo=False
        )
    print(f"Database engine created successfully for: {DATABASE_URL.split('@')[0] if '@' in DATABASE_URL else DATABASE_URL}")
except Exception as e:
    print(f"Error creating database engine: {e}")
    # Fallback to SQLite
    DATABASE_URL = "sqlite:///./job_analyzer.db"
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False}
    )
    print("Falling back to SQLite database")

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Create tables
def create_tables():
    from backend.models import Base
    Base.metadata.create_all(bind=engine) 