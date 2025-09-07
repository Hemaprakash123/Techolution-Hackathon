#!/usr/bin/env python3
"""
Test script for Gemini API integration
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from gemini_service import analyze_text_with_gemini, parse_gemini_response

def test_gemini():
    print("🧪 Testing Gemini API integration...")
    
    # Sample text for testing
    test_text = """
    Project: E-commerce Website Development
    
    We need to develop a modern e-commerce website with the following requirements:
    - Frontend: React.js with responsive design
    - Backend: Node.js with Express framework
    - Database: MongoDB for product catalog
    - Payment: Stripe integration
    - Authentication: JWT-based user management
    
    Timeline: 3 months
    Budget: $50,000
    Priority: High
    
    The project should be completed by December 2024.
    """
    
    print("📝 Test text:")
    print(test_text[:200] + "...")
    print()
    
    try:
        print("🚀 Calling Gemini API...")
        response = analyze_text_with_gemini(test_text)
        
        if response is None:
            print("❌ Gemini API returned None")
            return False
            
        print("✅ Gemini API response received")
        print("📊 Response structure:", list(response.keys()) if isinstance(response, dict) else type(response))
        
        print("\n🔍 Parsing response...")
        project_data = parse_gemini_response(response)
        
        if project_data is None:
            print("❌ Failed to parse Gemini response")
            return False
            
        print("✅ Successfully parsed project data!")
        print("📋 Project data keys:", list(project_data.keys()) if isinstance(project_data, dict) else type(project_data))
        
        # Print the parsed data
        import json
        print("\n📄 Parsed Project Data:")
        print(json.dumps(project_data, indent=2))
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_gemini()
    if success:
        print("\n🎉 Gemini integration test PASSED!")
    else:
        print("\n💥 Gemini integration test FAILED!")
        sys.exit(1)

