# SpendSight AI - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Python 3.8+
- Node.js 16+
- Tesseract OCR
- Google Gemini API key
- Square Developer account

### 1. Clone and Setup
```bash
git clone <repository-url>
cd SpendSight
```

### 2. Configure Environment
```bash
cp env.example .env
# Edit .env with your API keys
```

Required environment variables:
```env
GEMINI_API_KEY=your-gemini-api-key
SQUARE_APPLICATION_ID=your-square-app-id
SQUARE_ACCESS_TOKEN=your-square-access-token
```

### 3. Install Dependencies

#### Install Tesseract OCR
```bash
# macOS
brew install tesseract

# Ubuntu/Debian
sudo apt-get install tesseract-ocr

# Windows
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

#### Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Install Node.js Dependencies
```bash
npm install
```

### 4. Start the Application
```bash
./start.sh
```

Or start manually:
```bash
# Terminal 1 - Backend
cd backend
python main.py

# Terminal 2 - Frontend
npm start
```

### 5. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## 🎯 First Steps

1. **Register an Account**: Create a new account at http://localhost:3000/register
2. **Upload a Receipt**: Go to the Upload page and drag & drop a receipt image
3. **View Dashboard**: See your spending insights and analytics
4. **Explore Insights**: Check out the detailed analytics and charts

## 📱 Features to Try

### Receipt Processing
- Upload a receipt image (JPEG, PNG, etc.)
- Watch AI extract merchant, total, items, and category
- See Square integration enrich the data

### Analytics Dashboard
- View spending by category (pie charts)
- See monthly trends (line charts)
- Check top merchants and spending patterns
- Review anomaly detection alerts

### Bill Splitting
- Upload a receipt
- Click "Split Bill" to generate Square payment links
- Share links with friends for easy payment

### Data Export
- Export receipt data as JSON
- Download structured data for other tools

## 🔧 Troubleshooting

### Common Issues

**"Tesseract not found"**
```bash
# Install Tesseract OCR
brew install tesseract  # macOS
sudo apt-get install tesseract-ocr  # Ubuntu
```

**"Gemini API key not set"**
```bash
# Add to .env file
echo "GEMINI_API_KEY=your-key-here" >> .env
```

**"Database connection failed"**
```bash
# Check if using SQLite (default) or PostgreSQL
# SQLite should work out of the box
# For PostgreSQL, update DATABASE_URL in .env
```

**"Port already in use"**
```bash
# Kill processes using ports 3000 or 8000
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

### Getting Help

1. Check the logs in terminal output
2. Visit http://localhost:8000/docs for API documentation
3. Review the system design in `/docs/system-design.md`
4. Check GitHub issues for common problems

## 🎨 Customization

### Adding New Categories
Edit `backend/services/receipt_processor.py`:
```python
# Add new category keywords
if any(word in text_lower for word in ['gym', 'fitness', 'yoga']):
    category = "Health & Fitness"
```

### Modifying AI Prompts
Edit the prompt in `backend/services/receipt_processor.py`:
```python
prompt = f"""
Parse the following receipt text...
# Add your custom instructions here
"""
```

### Styling Changes
Edit `src/App.css` and `tailwind.config.js` for custom styling.

## 🚀 Production Deployment

### Using Docker
```bash
docker-compose up -d
```

### Manual Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Use production WSGI server (Gunicorn)
4. Set up reverse proxy (Nginx)
5. Configure SSL certificates

## 📊 API Examples

### Upload Receipt
```bash
curl -X POST "http://localhost:8000/api/parse-receipt" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@receipt.jpg"
```

### Get Insights
```bash
curl -X GET "http://localhost:8000/api/insights" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Split Bill
```bash
curl -X POST "http://localhost:8000/api/receipts/123/split" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🎉 You're Ready!

SpendSight AI is now running and ready to process your receipts. Start by uploading a receipt image and watch the AI magic happen!

For more detailed information, check out the full README.md and system design documentation.
