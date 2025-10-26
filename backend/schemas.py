from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional
from decimal import Decimal

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class ReceiptItemBase(BaseModel):
    name: str
    price: float
    quantity: int = 1

class ReceiptItemResponse(ReceiptItemBase):
    id: int
    square_catalog_id: Optional[str] = None
    
    class Config:
        from_attributes = True

class ReceiptBase(BaseModel):
    merchant: str
    total_amount: float
    category: Optional[str] = None
    timestamp: Optional[datetime] = None

class ReceiptCreate(ReceiptBase):
    items: List[ReceiptItemBase]

class ReceiptResponse(ReceiptBase):
    id: int
    user_id: int
    raw_text: Optional[str] = None
    square_merchant_id: Optional[str] = None
    square_location_id: Optional[str] = None
    created_at: datetime
    items: List[ReceiptItemResponse] = []
    
    class Config:
        from_attributes = True

class AuthResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class CategorySpending(BaseModel):
    category: str
    amount: float
    percentage: float
    count: int

class MerchantSpending(BaseModel):
    merchant: str
    amount: float
    count: int
    average_amount: float

class MonthlySpending(BaseModel):
    month: str
    amount: float
    count: int

class AnomalyAlert(BaseModel):
    type: str  # "large_transaction", "new_merchant", "price_spike"
    description: str
    severity: str  # "low", "medium", "high"
    receipt_id: int
    merchant: str
    amount: float

class InsightResponse(BaseModel):
    total_spending: float
    total_receipts: int
    category_breakdown: List[CategorySpending]
    top_merchants: List[MerchantSpending]
    monthly_trends: List[MonthlySpending]
    anomalies: List[AnomalyAlert]
    average_transaction: float
    spending_growth_rate: float
