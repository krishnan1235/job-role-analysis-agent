#!/usr/bin/env python3
"""
Cloud Database Setup Script
This script helps set up and verify cloud database connection
"""

import os
import sys
from dotenv import load_dotenv

def check_env_file():
    """Check if .env file exists and has cloud database configuration"""
    if not os.path.exists(".env"):
        print("ERROR: .env file not found")
        print("Please create a .env file with your cloud database configuration")
        return False
    
    with open(".env", "r") as f:
        content = f.read()
        
    if "DATABASE_URL" not in content:
        print("ERROR: DATABASE_URL not found in .env file")
        return False
        
    if "sqlite" in content and "postgresql" not in content:
        print("WARNING: You're still using SQLite. To use cloud database, update DATABASE_URL to PostgreSQL")
        return False
    
    print("SUCCESS: Environment file configured for cloud database")
    return True

def install_postgresql_driver():
    """Install PostgreSQL driver if not already installed"""
    try:
        import psycopg2
        print("SUCCESS: PostgreSQL driver already installed")
        return True
    except ImportError:
        print("Installing PostgreSQL driver...")
        try:
            import subprocess
            subprocess.check_call([sys.executable, "-m", "pip", "install", "psycopg2-binary"])
            print("SUCCESS: PostgreSQL driver installed successfully")
            return True
        except subprocess.CalledProcessError:
            print("ERROR: Failed to install PostgreSQL driver")
            return False

def test_database_connection():
    """Test connection to cloud database"""
    try:
        from backend.database import get_db
        db = next(get_db())
        print("SUCCESS: Cloud database connection successful!")
        return True
    except Exception as e:
        print(f"ERROR: Database connection failed: {e}")
        print("\nTroubleshooting tips:")
        print("1. Check your DATABASE_URL in .env file")
        print("2. Verify your cloud database is running")
        print("3. Check if your IP is allowed in database settings")
        print("4. Ensure SSL is properly configured")
        return False

def setup_database_tables():
    """Set up database tables"""
    try:
        from backend.database import create_tables
        create_tables()
        print("SUCCESS: Database tables created successfully")
        return True
    except Exception as e:
        print(f"ERROR: Failed to create tables: {e}")
        return False

def main():
    print("Cloud Database Setup")
    print("=" * 40)
    
    # Load environment variables
    load_dotenv()
    
    # Check environment configuration
    if not check_env_file():
        print("\nPlease configure your .env file with cloud database settings")
        print("See cloud_database_setup.md for detailed instructions")
        sys.exit(1)
    
    # Install PostgreSQL driver
    if not install_postgresql_driver():
        sys.exit(1)
    
    # Test database connection
    if not test_database_connection():
        sys.exit(1)
    
    # Set up database tables
    if not setup_database_tables():
        sys.exit(1)
    
    print("\nSUCCESS: Cloud database setup completed successfully!")
    print("\nNext steps:")
    print("1. Your application is now using cloud database")
    print("2. Run: python main.py (for backend)")
    print("3. Run: cd frontend && npm start (for frontend)")
    print("4. Monitor your database in the cloud dashboard")

if __name__ == "__main__":
    main() 