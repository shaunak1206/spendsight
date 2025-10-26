from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from models import Receipt, ReceiptItem
from schemas import InsightResponse, CategorySpending, MerchantSpending, MonthlySpending, AnomalyAlert
from typing import List, Dict, Any
from datetime import datetime, timedelta
import statistics

class InsightsService:
    
    async def generate_insights(self, user_id: int, db: Session) -> InsightResponse:
        """Generate comprehensive spending insights for a user"""
        
        # Get all receipts for the user
        receipts = db.query(Receipt).filter(Receipt.user_id == user_id).all()
        
        if not receipts:
            return self._empty_insights()
        
        # Calculate basic metrics
        total_spending = sum(receipt.total_amount for receipt in receipts)
        total_receipts = len(receipts)
        average_transaction = total_spending / total_receipts if total_receipts > 0 else 0
        
        # Generate category breakdown
        category_breakdown = await self._get_category_breakdown(receipts)
        
        # Generate top merchants
        top_merchants = await self._get_top_merchants(receipts)
        
        # Generate monthly trends
        monthly_trends = await self._get_monthly_trends(receipts)
        
        # Detect anomalies
        anomalies = await self._detect_anomalies(receipts, db)
        
        # Calculate spending growth rate
        growth_rate = await self._calculate_growth_rate(receipts)
        
        return InsightResponse(
            total_spending=total_spending,
            total_receipts=total_receipts,
            category_breakdown=category_breakdown,
            top_merchants=top_merchants,
            monthly_trends=monthly_trends,
            anomalies=anomalies,
            average_transaction=average_transaction,
            spending_growth_rate=growth_rate
        )
    
    async def _get_category_breakdown(self, receipts: List[Receipt]) -> List[CategorySpending]:
        """Calculate spending by category"""
        category_totals = {}
        category_counts = {}
        
        for receipt in receipts:
            category = receipt.category or "Other"
            amount = receipt.total_amount
            
            if category not in category_totals:
                category_totals[category] = 0
                category_counts[category] = 0
            
            category_totals[category] += amount
            category_counts[category] += 1
        
        total_spending = sum(category_totals.values())
        
        breakdown = []
        for category, amount in category_totals.items():
            percentage = (amount / total_spending * 100) if total_spending > 0 else 0
            breakdown.append(CategorySpending(
                category=category,
                amount=amount,
                percentage=percentage,
                count=category_counts[category]
            ))
        
        return sorted(breakdown, key=lambda x: x.amount, reverse=True)
    
    async def _get_top_merchants(self, receipts: List[Receipt]) -> List[MerchantSpending]:
        """Get top merchants by spending"""
        merchant_totals = {}
        merchant_counts = {}
        
        for receipt in receipts:
            merchant = receipt.merchant
            amount = receipt.total_amount
            
            if merchant not in merchant_totals:
                merchant_totals[merchant] = 0
                merchant_counts[merchant] = 0
            
            merchant_totals[merchant] += amount
            merchant_counts[merchant] += 1
        
        merchants = []
        for merchant, amount in merchant_totals.items():
            count = merchant_counts[merchant]
            average_amount = amount / count if count > 0 else 0
            
            merchants.append(MerchantSpending(
                merchant=merchant,
                amount=amount,
                count=count,
                average_amount=average_amount
            ))
        
        return sorted(merchants, key=lambda x: x.amount, reverse=True)[:10]
    
    async def _get_monthly_trends(self, receipts: List[Receipt]) -> List[MonthlySpending]:
        """Get monthly spending trends"""
        monthly_totals = {}
        monthly_counts = {}
        
        for receipt in receipts:
            if receipt.timestamp:
                month_key = receipt.timestamp.strftime("%Y-%m")
            else:
                month_key = receipt.created_at.strftime("%Y-%m")
            
            amount = receipt.total_amount
            
            if month_key not in monthly_totals:
                monthly_totals[month_key] = 0
                monthly_counts[month_key] = 0
            
            monthly_totals[month_key] += amount
            monthly_counts[month_key] += 1
        
        trends = []
        for month, amount in monthly_totals.items():
            trends.append(MonthlySpending(
                month=month,
                amount=amount,
                count=monthly_counts[month]
            ))
        
        return sorted(trends, key=lambda x: x.month)
    
    async def _detect_anomalies(self, receipts: List[Receipt], db: Session) -> List[AnomalyAlert]:
        """Detect spending anomalies"""
        anomalies = []
        
        if len(receipts) < 2:
            return anomalies
        
        amounts = [receipt.total_amount for receipt in receipts]
        mean_amount = statistics.mean(amounts)
        std_amount = statistics.stdev(amounts) if len(amounts) > 1 else 0
        
        # Detect large transactions (2+ standard deviations above mean)
        for receipt in receipts:
            if receipt.total_amount > mean_amount + 2 * std_amount:
                anomalies.append(AnomalyAlert(
                    type="large_transaction",
                    description=f"Large transaction of ${receipt.total_amount:.2f} at {receipt.merchant}",
                    severity="high" if receipt.total_amount > mean_amount + 3 * std_amount else "medium",
                    receipt_id=receipt.id,
                    merchant=receipt.merchant,
                    amount=receipt.total_amount
                ))
        
        # Detect new merchants (merchants with only 1 transaction)
        merchant_counts = {}
        for receipt in receipts:
            merchant_counts[receipt.merchant] = merchant_counts.get(receipt.merchant, 0) + 1
        
        for receipt in receipts:
            if merchant_counts[receipt.merchant] == 1:
                anomalies.append(AnomalyAlert(
                    type="new_merchant",
                    description=f"New merchant: {receipt.merchant}",
                    severity="low",
                    receipt_id=receipt.id,
                    merchant=receipt.merchant,
                    amount=receipt.total_amount
                ))
        
        # Detect price spikes for similar items
        await self._detect_price_spikes(receipts, anomalies)
        
        return anomalies
    
    async def _detect_price_spikes(self, receipts: List[Receipt], anomalies: List[AnomalyAlert]):
        """Detect price spikes for similar items"""
        # Group receipts by merchant
        merchant_receipts = {}
        for receipt in receipts:
            if receipt.merchant not in merchant_receipts:
                merchant_receipts[receipt.merchant] = []
            merchant_receipts[receipt.merchant].append(receipt)
        
        # Check for price spikes within each merchant
        for merchant, merchant_receipts_list in merchant_receipts.items():
            if len(merchant_receipts_list) < 3:
                continue
            
            amounts = [r.total_amount for r in merchant_receipts_list]
            amounts.sort()
            
            # Check if the most recent transaction is significantly higher
            recent_amount = amounts[-1]
            previous_amounts = amounts[:-1]
            
            if previous_amounts and recent_amount > max(previous_amounts) * 1.5:
                recent_receipt = max(merchant_receipts_list, key=lambda x: x.created_at)
                anomalies.append(AnomalyAlert(
                    type="price_spike",
                    description=f"Price spike at {merchant}: ${recent_amount:.2f} vs avg ${statistics.mean(previous_amounts):.2f}",
                    severity="medium",
                    receipt_id=recent_receipt.id,
                    merchant=merchant,
                    amount=recent_amount
                ))
    
    async def _calculate_growth_rate(self, receipts: List[Receipt]) -> float:
        """Calculate month-over-month spending growth rate"""
        if len(receipts) < 2:
            return 0.0
        
        # Group by month
        monthly_spending = {}
        for receipt in receipts:
            if receipt.timestamp:
                month_key = receipt.timestamp.strftime("%Y-%m")
            else:
                month_key = receipt.created_at.strftime("%Y-%m")
            
            monthly_spending[month_key] = monthly_spending.get(month_key, 0) + receipt.total_amount
        
        # Sort by month
        sorted_months = sorted(monthly_spending.keys())
        
        if len(sorted_months) < 2:
            return 0.0
        
        # Calculate growth rate between last two months
        current_month = sorted_months[-1]
        previous_month = sorted_months[-2]
        
        current_amount = monthly_spending[current_month]
        previous_amount = monthly_spending[previous_month]
        
        if previous_amount == 0:
            return 0.0
        
        growth_rate = ((current_amount - previous_amount) / previous_amount) * 100
        return round(growth_rate, 2)
    
    def _empty_insights(self) -> InsightResponse:
        """Return empty insights for new users"""
        return InsightResponse(
            total_spending=0.0,
            total_receipts=0,
            category_breakdown=[],
            top_merchants=[],
            monthly_trends=[],
            anomalies=[],
            average_transaction=0.0,
            spending_growth_rate=0.0
        )
