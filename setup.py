#!/usr/bin/env python3
"""
Setup script for Job Description Analyzer Agent
"""

import os
import subprocess
import sys

def check_python_version():
    """Check if Python version is compatible"""
    if sys.version_info < (3, 8):
        print("ERROR: Python 3.8 or higher is required")
        return False
    print("SUCCESS: Python version is compatible")
    return True

def install_dependencies():
    """Install Python dependencies"""
    try:
        print("Installing Python dependencies...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("SUCCESS: Python dependencies installed successfully")
        return True
    except subprocess.CalledProcessError:
        print("ERROR: Failed to install Python dependencies")
        return False

def check_env_file():
    """Check if .env file exists and has required variables"""
    if not os.path.exists(".env"):
        print("WARNING: .env file not found")
        print("Please create a .env file with your Google API key:")
        print("GOOGLE_API_KEY=your_google_api_key_here")
        print("Get your API key from: https://makersuite.google.com/app/apikey")
        return False
    
    with open(".env", "r") as f:
        content = f.read()
        if "GOOGLE_API_KEY" not in content or "your_google_api_key_here" in content:
            print("WARNING: Please set your Google API key in the .env file")
            return False
    
    print("SUCCESS: Environment variables configured")
    return True

def main():
    print("Setting up Job Description Analyzer Agent")
    print("=" * 50)
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    # Install dependencies
    if not install_dependencies():
        sys.exit(1)
    
    # Check environment
    if not check_env_file():
        print("\nNext steps:")
        print("1. Create a .env file with your Google API key")
        print("2. Run: python main.py (for backend)")
        print("3. Run: cd frontend && npm install && npm start (for frontend)")
        sys.exit(1)
    
    print("\nSUCCESS: Setup completed successfully!")
    print("\nTo run the application:")
    print("1. Backend: python main.py")
    print("2. Frontend: cd frontend && npm install && npm start")
    print("3. Open: http://localhost:3000")

if __name__ == "__main__":
    main() 