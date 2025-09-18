#!/usr/bin/env python3
"""
Database Setup Script for Job Analyzer
This script initializes the database and creates all necessary tables.
"""

import os
import sys
from dotenv import load_dotenv

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend.database import create_tables, engine
from backend.models import Base
from backend.user_service import UserService
from backend.database import get_db

def setup_database():
    """Initialize database and create tables"""
    print("Setting up database...")
    
    try:
        # Create tables
        create_tables()
        print("SUCCESS: Database tables created successfully")
        
        # Test database connection
        db = next(get_db())
        print("SUCCESS: Database connection successful")
        
        # Create a test user if none exists
        user_service = UserService(db)
        test_user = user_service.get_user_by_id("test")
        
        if not test_user:
            print("Creating test user...")
            user, error = user_service.create_user(
                name="Demo User",
                email="demo@example.com",
                password="demo123"
            )
            if user:
                print(f"SUCCESS: Test user created: {user.name}")
            else:
                print(f"ERROR: Error creating test user: {error}")
        
        print("SUCCESS: Database setup completed successfully!")
        print("\nDatabase Configuration:")
        print(f"   - Database URL: {os.getenv('DATABASE_URL', 'sqlite:///./job_analyzer.db')}")
        print(f"   - Tables: users, analyses, user_sessions")
        print(f"   - Test user: demo@example.com / demo123")
        
    except Exception as e:
        print(f"ERROR: Database setup failed: {e}")
        return False
    
    return True

if __name__ == "__main__":
    load_dotenv()
    setup_database() 