from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import uvicorn
import os
from dotenv import load_dotenv

from database import get_db, engine, Base
from models import User, Receipt, ReceiptItem
from schemas import (
    UserCreate, UserResponse, ReceiptCreate, ReceiptResponse,
    ReceiptItemResponse, InsightResponse, AuthResponse
)
from services.auth import AuthService
from services.receipt_processor import ReceiptProcessor
from services.square_integration import SquareService
from services.insights import InsightsService

# Load environment variables
load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SpendSight AI",
    description="AI-powered receipt processing platform with Square integration",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
auth_service = AuthService()
receipt_processor = ReceiptProcessor()
square_service = SquareService()
insights_service = InsightsService()

security = HTTPBearer()

@app.get("/")
async def root():
    return {"message": "SpendSight AI API", "version": "1.0.0"}

@app.post("/api/test-receipt")
async def test_receipt(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Test receipt processing without file upload"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    
    # Create a simple test receipt
    from datetime import datetime
    receipt_data = {
        "merchant": "Test Store",
        "total": 10.00,
        "timestamp": datetime.now().isoformat(),
        "category": "Other",
        "items": [{"name": "Test Item", "price": 10.00, "quantity": 1}],
        "raw_text": "Test receipt for debugging"
    }
    
    # Save to database
    receipt = Receipt(
        user_id=user.id,
        merchant=receipt_data["merchant"],
        total_amount=receipt_data["total"],
        category=receipt_data["category"],
        timestamp=datetime.now(),
        raw_text=receipt_data["raw_text"]
    )
    
    db.add(receipt)
    db.commit()
    db.refresh(receipt)
    
    return {"message": "Test receipt created successfully", "receipt_id": receipt.id}

@app.post("/api/auth/register", response_model=AuthResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    return await auth_service.register(user_data, db)

@app.post("/api/auth/login", response_model=AuthResponse)
async def login(email: str, password: str, db: Session = Depends(get_db)):
    """Login user"""
    return await auth_service.login(email, password, db)

@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get current user info"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    return user

@app.post("/api/parse-receipt", response_model=ReceiptResponse)
async def parse_receipt(
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Parse receipt image and extract structured data"""
    try:
        user = await auth_service.get_current_user(credentials.credentials, db)
        
        # Process the receipt
        receipt_data = await receipt_processor.process_receipt(file)
        
        # Enrich with Square data if merchant is found (temporarily disabled for debugging)
        enriched_data = {}
        
        # Save to database
        from datetime import datetime
        receipt = Receipt(
            user_id=user.id,
            merchant=receipt_data["merchant"],
            total_amount=receipt_data["total"],
            category=receipt_data["category"],
            timestamp=datetime.now(),
            raw_text=receipt_data["raw_text"],
            square_merchant_id=enriched_data.get("square_merchant_id"),
            square_location_id=enriched_data.get("square_location_id")
        )
        
        db.add(receipt)
        db.commit()
        db.refresh(receipt)
        
        # Save receipt items
        for item_data in receipt_data["items"]:
            item = ReceiptItem(
                receipt_id=receipt.id,
                name=item_data["name"],
                price=item_data["price"],
                quantity=item_data.get("quantity", 1),
                square_catalog_id=enriched_data.get("items", {}).get(item_data["name"], {}).get("catalog_id")
            )
            db.add(item)
        
        db.commit()
        
        return receipt
    except Exception as e:
        print(f"Error in parse_receipt: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing receipt: {str(e)}")

@app.get("/api/receipts", response_model=list[ReceiptResponse])
async def get_receipts(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """Get user's receipts"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    
    receipts = db.query(Receipt).filter(
        Receipt.user_id == user.id
    ).offset(skip).limit(limit).all()
    
    return receipts

@app.get("/api/receipts/{receipt_id}", response_model=ReceiptResponse)
async def get_receipt(
    receipt_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get specific receipt with items"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    
    receipt = db.query(Receipt).filter(
        Receipt.id == receipt_id,
        Receipt.user_id == user.id
    ).first()
    
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    
    return receipt

@app.get("/api/insights", response_model=InsightResponse)
async def get_insights(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get spending insights and analytics"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    
    insights = await insights_service.generate_insights(user.id, db)
    return insights

@app.post("/api/receipts/{receipt_id}/split")
async def split_receipt(
    receipt_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Generate split bill payment links"""
    user = await auth_service.get_current_user(credentials.credentials, db)
    
    receipt = db.query(Receipt).filter(
        Receipt.id == receipt_id,
        Receipt.user_id == user.id
    ).first()
    
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    
    # Generate Square payment links for splitting
    payment_links = await square_service.create_split_payment_links(receipt)
    
    return {"payment_links": payment_links}

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000)),
        reload=True
    )
