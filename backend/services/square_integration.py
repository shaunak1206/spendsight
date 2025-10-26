import requests
import os
from typing import Dict, List, Any, Optional
from dotenv import load_dotenv

load_dotenv()

class SquareService:
    def __init__(self):
        self.application_id = os.getenv("SQUARE_APPLICATION_ID")
        self.access_token = os.getenv("SQUARE_ACCESS_TOKEN")
        self.environment = os.getenv("SQUARE_ENVIRONMENT", "sandbox")
        
        if self.environment == "sandbox":
            self.base_url = "https://connect.squareupsandbox.com"
        else:
            self.base_url = "https://connect.squareup.com"
        
        self.headers = {
            "Square-Version": "2023-10-18",
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
    
    async def enrich_receipt_data(self, receipt_data: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich receipt data with Square merchant and catalog information"""
        
        merchant_name = receipt_data.get("merchant", "")
        enriched_data = {}
        
        # Search for matching merchant
        merchant_info = await self._search_merchant(merchant_name)
        if merchant_info:
            enriched_data.update(merchant_info)
            
            # Get catalog items if merchant found
            catalog_items = await self._get_catalog_items(merchant_info.get("square_location_id"))
            if catalog_items:
                enriched_data["items"] = catalog_items
        
        return enriched_data
    
    async def _search_merchant(self, merchant_name: str) -> Optional[Dict[str, Any]]:
        """Search for merchant in Square"""
        try:
            # Use Square's Search Merchants API
            url = f"{self.base_url}/v2/merchants"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                merchants = response.json().get("merchant", [])
                
                # Simple name matching (in production, use more sophisticated matching)
                for merchant in merchants:
                    if merchant_name.lower() in merchant.get("business_name", "").lower():
                        return {
                            "square_merchant_id": merchant.get("id"),
                            "square_location_id": merchant.get("main_location_id"),
                            "business_name": merchant.get("business_name")
                        }
            
            return None
            
        except Exception as e:
            print(f"Error searching merchant: {e}")
            return None
    
    async def _get_catalog_items(self, location_id: str) -> Optional[Dict[str, Any]]:
        """Get catalog items for a Square location"""
        if not location_id:
            return None
            
        try:
            url = f"{self.base_url}/v2/catalog/search"
            payload = {
                "object_types": ["ITEM"],
                "query": {
                    "exact_query": {
                        "attribute_name": "name",
                        "attribute_value": ""
                    }
                }
            }
            
            response = requests.post(url, headers=self.headers, json=payload)
            
            if response.status_code == 200:
                items = response.json().get("objects", [])
                catalog_map = {}
                
                for item in items:
                    item_data = item.get("item_data", {})
                    name = item_data.get("name", "")
                    if name:
                        catalog_map[name] = {
                            "catalog_id": item.get("id"),
                            "name": name,
                            "description": item_data.get("description", ""),
                            "category": item_data.get("category_id", "")
                        }
                
                return catalog_map
            
            return None
            
        except Exception as e:
            print(f"Error getting catalog items: {e}")
            return None
    
    async def create_split_payment_links(self, receipt) -> List[Dict[str, str]]:
        """Create Square payment links for bill splitting"""
        try:
            payment_links = []
            
            # Calculate per-person amount
            total_amount = receipt.total_amount
            num_people = 2  # Default to 2 people, could be made configurable
            
            per_person_amount = total_amount / num_people
            
            for i in range(num_people):
                # Create payment link using Square's Payment Links API
                url = f"{self.base_url}/v2/online-checkout/payment-links"
                payload = {
                    "idempotency_key": f"split-{receipt.id}-{i}",
                    "checkout_options": {
                        "ask_for_shipping_address": False,
                        "allow_tipping": False
                    },
                    "order": {
                        "location_id": receipt.square_location_id,
                        "line_items": [
                            {
                                "name": f"Split bill - {receipt.merchant}",
                                "quantity": "1",
                                "base_price_money": {
                                    "amount": int(per_person_amount * 100),  # Convert to cents
                                    "currency": "USD"
                                }
                            }
                        ]
                    }
                }
                
                response = requests.post(url, headers=self.headers, json=payload)
                
                if response.status_code == 200:
                    payment_link_data = response.json().get("payment_link", {})
                    payment_links.append({
                        "person": i + 1,
                        "amount": per_person_amount,
                        "payment_url": payment_link_data.get("url"),
                        "payment_id": payment_link_data.get("id")
                    })
            
            return payment_links
            
        except Exception as e:
            print(f"Error creating payment links: {e}")
            return []
    
    async def get_merchant_analytics(self, merchant_id: str) -> Dict[str, Any]:
        """Get analytics data for a merchant"""
        try:
            # This would use Square's Analytics API
            # For now, return mock data
            return {
                "total_sales": 0,
                "transaction_count": 0,
                "average_transaction": 0,
                "top_products": [],
                "customer_insights": {}
            }
            
        except Exception as e:
            print(f"Error getting merchant analytics: {e}")
            return {}
