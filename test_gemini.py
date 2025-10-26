#!/usr/bin/env python3
"""
Test script to verify Gemini API integration
Run this to test if your Gemini API key works correctly
"""

import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_gemini_connection():
    """Test Gemini API connection and basic functionality"""
    try:
        import google.generativeai as genai
        
        # Configure Gemini API
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            print("❌ GEMINI_API_KEY not found in environment variables")
            print("   Please add GEMINI_API_KEY to your .env file")
            return False
        
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        # Test with a simple prompt
        print("🧪 Testing Gemini API connection...")
        response = model.generate_content(
            "Parse this receipt text and return JSON: 'Starbucks Coffee, 123 Main St, Total: $4.50, Date: 2024-01-15'",
            generation_config=genai.types.GenerationConfig(
                temperature=0.1,
                max_output_tokens=500,
            )
        )
        
        print("✅ Gemini API connection successful!")
        print(f"📝 Response: {response.text[:200]}...")
        return True
        
    except ImportError:
        print("❌ google-generativeai package not installed")
        print("   Run: pip install google-generativeai")
        return False
    except Exception as e:
        print(f"❌ Gemini API test failed: {str(e)}")
        return False

def test_required_packages():
    """Test if all required packages are installed"""
    required_packages = [
        'fastapi',
        'uvicorn',
        'sqlalchemy',
        'opencv-python',
        'pytesseract',
        'pillow',
        'google-generativeai',
        'requests',
        'pandas',
        'numpy'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'opencv-python':
                import cv2
            elif package == 'pytesseract':
                import pytesseract
            elif package == 'google-generativeai':
                import google.generativeai
            else:
                __import__(package.replace('-', '_'))
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Missing packages: {', '.join(missing_packages)}")
        print("   Run: pip install -r requirements.txt")
        return False
    else:
        print("✅ All required packages are installed")
        return True

def test_tesseract():
    """Test if Tesseract OCR is available"""
    try:
        import pytesseract
        # Try to get tesseract version
        version = pytesseract.get_tesseract_version()
        print(f"✅ Tesseract OCR found (version: {version})")
        return True
    except Exception as e:
        print(f"❌ Tesseract OCR not found: {str(e)}")
        print("   Install with: brew install tesseract (macOS) or apt-get install tesseract-ocr (Ubuntu)")
        return False

if __name__ == "__main__":
    print("🚀 SpendSight AI - Gemini Integration Test")
    print("=" * 50)
    
    # Test packages
    packages_ok = test_required_packages()
    print()
    
    # Test Tesseract
    tesseract_ok = test_tesseract()
    print()
    
    # Test Gemini API
    gemini_ok = test_gemini_connection()
    print()
    
    # Summary
    print("=" * 50)
    if packages_ok and tesseract_ok and gemini_ok:
        print("🎉 All tests passed! You're ready to run SpendSight AI")
        print("   Run: ./start.sh")
    else:
        print("❌ Some tests failed. Please fix the issues above before running the application.")
        sys.exit(1)
