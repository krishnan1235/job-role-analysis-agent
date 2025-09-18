#!/usr/bin/env python3
"""
Test script to verify Gemini API connection
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

def test_gemini_api():
    """Test the Gemini API connection"""
    try:
        # Check API key
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            print("ERROR: GOOGLE_API_KEY not found in environment variables")
            return False
        
        if api_key == "your_google_api_key_here":
            print("ERROR: Please set your actual Google API key in the .env file")
            return False
        
        print("SUCCESS: API key found")
        
        # Configure Gemini
        genai.configure(api_key=api_key)
        
        # List available models
        print("Available models:")
        for m in genai.list_models():
            print(f"  - {m.name}")
        
        # Try different model names
        model_names = ['gemini-pro', 'gemini-1.5-pro', 'gemini-1.0-pro']
        
        for model_name in model_names:
            try:
                print(f"\nTesting model: {model_name}")
                model = genai.GenerativeModel(model_name)
                
                # Test with a simple prompt
                test_prompt = "Hello, can you respond with 'API test successful'?"
                response = model.generate_content(test_prompt)
                
                print("SUCCESS: Gemini API test successful!")
                print(f"Response: {response.text}")
                return True
                
            except Exception as e:
                print(f"ERROR: Model {model_name} failed: {e}")
                continue
        
        print("ERROR: All models failed")
        return False
        
    except Exception as e:
        print(f"ERROR: Gemini API test failed: {e}")
        return False

if __name__ == "__main__":
    print("Testing Gemini API connection...")
    success = test_gemini_api()
    
    if success:
        print("\nSUCCESS: API is working correctly!")
    else:
        print("\nPlease check your API key and try again.") 