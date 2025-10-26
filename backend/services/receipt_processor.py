import cv2
import pytesseract
import numpy as np
from PIL import Image
import io
import json
import re
from datetime import datetime
from typing import Dict, List, Any
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

class ReceiptProcessor:
    def __init__(self):
        # Configure Gemini API
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        self.model = genai.GenerativeModel('gemini-2.0-flash')
        
    async def process_receipt(self, file) -> Dict[str, Any]:
        """Process uploaded receipt image and extract structured data"""
        
        print(f"Processing receipt: {file.filename}")
        
        try:
            # Read and preprocess image
            image_data = await file.read()
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to OpenCV format
            cv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            
            # Preprocess image for better OCR
            processed_image = self._preprocess_image(cv_image)
            
            # Extract text using OCR
            raw_text = pytesseract.image_to_string(processed_image)
            print(f"OCR extracted text: {raw_text[:200]}...")
            
            # Parse using LLM
            structured_data = await self._parse_with_llm(raw_text)
            
            return structured_data
            
        except Exception as e:
            print(f"Error processing receipt: {e}")
            # Fallback: create a simple test receipt
            return {
                "merchant": "Unknown Store",
                "total": 0.00,
                "timestamp": datetime.now().isoformat(),
                "category": "Other",
                "items": [{"name": "Unknown Item", "price": 0.00, "quantity": 1}],
                "raw_text": f"Error processing receipt: {str(e)}"
            }
    
    def _preprocess_image(self, image):
        """Preprocess image for better OCR results"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply Gaussian blur to reduce noise
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Apply adaptive thresholding
        thresh = cv2.adaptiveThreshold(
            blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
        )
        
        # Morphological operations to clean up
        kernel = np.ones((1, 1), np.uint8)
        cleaned = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
        
        return cleaned
    
    async def _parse_with_llm(self, raw_text: str) -> Dict[str, Any]:
        """Use LLM to parse receipt text into structured data"""
        
        prompt = f"""
        Parse the following receipt text and extract structured information. Return a JSON object with the following fields:
        
        {{
            "merchant": "Store/restaurant name",
            "total": 0.00,
            "timestamp": "YYYY-MM-DD HH:MM:SS or null if not found",
            "category": "Food & Drink, Travel, Utilities, Shopping, Entertainment, Healthcare, Other",
            "items": [
                {{
                    "name": "Item name",
                    "price": 0.00,
                    "quantity": 1
                }}
            ]
        }}
        
        Receipt text:
        {raw_text}
        
        IMPORTANT RULES:
        - Extract the ACTUAL total amount (look for "Total", "Amount Due", "Grand Total", "Final Total")
        - Identify the merchant name (usually at the top of receipt)
        - Parse ALL individual items with their correct prices
        - Categorize based on merchant type:
          * "Shopping" for retail stores, department stores, clothing stores, electronics
          * "Food & Drink" for restaurants, cafes, fast food, grocery stores
          * "Travel" for gas stations, hotels, airlines, transportation
          * "Entertainment" for movies, games, sports, events
          * "Healthcare" for pharmacies, medical services, health products
          * "Utilities" for phone, internet, electricity, water bills
        - Extract timestamp if available (date and time)
        - Be accurate with amounts - don't guess
        - Return valid JSON only
        """
        
        try:
            # Make the Gemini call in a thread to avoid blocking
            import asyncio
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self.model.generate_content(
                    f"You are an expert at parsing receipt text and extracting structured data. Always return valid JSON.\n\n{prompt}",
                    generation_config=genai.types.GenerationConfig(
                        temperature=0.1,
                        max_output_tokens=2048,
                    )
                )
            )
            
            content = response.text.strip()
            
            # Clean up the response to ensure it's valid JSON
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            
            parsed_data = json.loads(content)
            
            # Add raw text and validate/clean data
            parsed_data["raw_text"] = raw_text
            parsed_data["timestamp"] = self._parse_timestamp(parsed_data.get("timestamp"))
            
            return parsed_data
            
        except Exception as e:
            # Fallback parsing if LLM fails
            return self._fallback_parse(raw_text)
    
    def _parse_timestamp(self, timestamp_str: str) -> str:
        """Parse and validate timestamp"""
        if not timestamp_str:
            return datetime.now().isoformat()
        
        try:
            # Try common date formats
            formats = [
                "%Y-%m-%d %H:%M:%S",
                "%m/%d/%Y %H:%M",
                "%d/%m/%Y %H:%M",
                "%Y-%m-%d",
                "%m/%d/%Y"
            ]
            
            for fmt in formats:
                try:
                    dt = datetime.strptime(timestamp_str, fmt)
                    return dt.isoformat()
                except ValueError:
                    continue
            
            return datetime.now().isoformat()
        except:
            return datetime.now().isoformat()
    
    def _fallback_parse(self, raw_text: str) -> Dict[str, Any]:
        """Fallback parsing using regex patterns"""
        
        # Extract total amount
        total_patterns = [
            r'total[:\s]*\$?(\d+\.?\d*)',
            r'amount[:\s]*\$?(\d+\.?\d*)',
            r'subtotal[:\s]*\$?(\d+\.?\d*)'
        ]
        
        total = 0.0
        for pattern in total_patterns:
            match = re.search(pattern, raw_text.lower())
            if match:
                total = float(match.group(1))
                break
        
        # Extract merchant (first line usually)
        lines = raw_text.strip().split('\n')
        merchant = lines[0] if lines else "Unknown Merchant"
        
        # Simple categorization based on keywords
        category = "Other"
        text_lower = raw_text.lower()
        if any(word in text_lower for word in ['restaurant', 'cafe', 'food', 'dining', 'pizza', 'burger']):
            category = "Food & Drink"
        elif any(word in text_lower for word in ['gas', 'fuel', 'station', 'travel', 'hotel']):
            category = "Travel"
        elif any(word in text_lower for word in ['grocery', 'market', 'store', 'shopping']):
            category = "Shopping"
        
        return {
            "merchant": merchant,
            "total": total,
            "timestamp": datetime.now().isoformat(),
            "category": category,
            "items": [{"name": "Unknown Item", "price": total, "quantity": 1}],
            "raw_text": raw_text
        }
