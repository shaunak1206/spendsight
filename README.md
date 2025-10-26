# SpendSight AI

An AI-powered receipt processing platform integrated with Square Developer APIs for intelligent expense tracking and spending insights.

## Features

### Core Functionality
- **Receipt Upload & Processing**: Upload receipt images with automatic OCR text extraction
- **AI-Powered Parsing**: Uses OpenAI GPT to extract structured data (merchant, total, items, timestamp, category)
- **Square Integration**: Merchant validation and product catalog enrichment
- **Expense Categorization**: Automatic categorization (Food & Drink, Travel, Utilities, etc.)
- **Anomaly Detection**: Identifies unusual spending patterns and large transactions

### Analytics & Insights
- **Spending Dashboard**: Visual overview of spending patterns and trends
- **Category Breakdown**: Pie charts and detailed spending by category
- **Merchant Analytics**: Top merchants and spending patterns
- **Monthly Trends**: Line charts showing spending over time
- **Growth Analysis**: Month-over-month spending growth rates

### Actions & Integrations
- **Bill Splitting**: Generate Square payment links for shared expenses
- **Data Export**: Export receipt data as JSON/CSV
- **API Access**: RESTful API for integration with other finance apps

## Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with Python 3.8+
- **Database**: PostgreSQL (or SQLite for development)
- **Authentication**: JWT-based authentication
- **OCR**: Tesseract OCR for text extraction
- **AI Processing**: Google Gemini Pro for receipt parsing
- **Square Integration**: Square Connect API v2

### Frontend (React)
- **Framework**: React 18 with functional components and hooks
- **Styling**: Tailwind CSS for responsive design
- **Charts**: Recharts for data visualization
- **File Upload**: React Dropzone for receipt uploads
- **Routing**: React Router for navigation

### AI Processing Pipeline
1. **Image Preprocessing**: OpenCV for image enhancement
2. **OCR Extraction**: Tesseract for text extraction
3. **LLM Parsing**: OpenAI GPT for structured data extraction
4. **Square Enrichment**: Merchant validation and catalog matching
5. **Categorization**: AI-powered expense categorization
6. **Anomaly Detection**: Pattern analysis for unusual spending

## Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL (or SQLite)
- Tesseract OCR

### Backend Setup

1. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Install Tesseract OCR**:
   ```bash
   # macOS
   brew install tesseract
   
   # Ubuntu/Debian
   sudo apt-get install tesseract-ocr
   
   # Windows
   # Download from: https://github.com/UB-Mannheim/tesseract/wiki
   ```

3. **Set up environment variables**:
   ```bash
   cp env.example .env
   # Edit .env with your API keys and database URL
   ```

4. **Run database migrations**:
   ```bash
   cd backend
   python -c "from database import engine, Base; Base.metadata.create_all(bind=engine)"
   ```

5. **Start the backend server**:
   ```bash
   cd backend
   python main.py
   ```

### Frontend Setup

1. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Receipt Processing
- `POST /api/parse-receipt` - Upload and process receipt image
- `GET /api/receipts` - Get user's receipts
- `GET /api/receipts/{id}` - Get specific receipt details
- `POST /api/receipts/{id}/split` - Create split payment links

### Analytics
- `GET /api/insights` - Get spending insights and analytics

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/spendsight

# JWT Secret
SECRET_KEY=your-secret-key-here

# Google Gemini API
GEMINI_API_KEY=your-gemini-api-key

# Square API
SQUARE_APPLICATION_ID=your-square-app-id
SQUARE_ACCESS_TOKEN=your-square-access-token
SQUARE_ENVIRONMENT=sandbox

# Server
HOST=0.0.0.0
PORT=8000
```

## Square API Setup

1. **Create Square Developer Account**: https://developer.squareup.com/
2. **Create Application**: Get Application ID and Access Token
3. **Configure Webhooks** (optional): For real-time merchant updates
4. **Set Environment**: Use sandbox for development, production for live

## Database Schema

### Users Table
- `id`: Primary key
- `email`: Unique email address
- `hashed_password`: Bcrypt hashed password
- `full_name`: User's full name
- `created_at`: Account creation timestamp
- `is_active`: Account status

### Receipts Table
- `id`: Primary key
- `user_id`: Foreign key to users
- `merchant`: Merchant name
- `total_amount`: Total receipt amount
- `category`: Expense category
- `timestamp`: Receipt timestamp
- `raw_text`: OCR extracted text
- `square_merchant_id`: Square merchant ID (if matched)
- `square_location_id`: Square location ID
- `created_at`: Record creation timestamp

### Receipt Items Table
- `id`: Primary key
- `receipt_id`: Foreign key to receipts
- `name`: Item name
- `price`: Item price
- `quantity`: Item quantity
- `square_catalog_id`: Square catalog item ID (if matched)

## Development

### Running Tests
```bash
# Backend tests
cd backend
python -m pytest

# Frontend tests
npm test
```

### Code Formatting
```bash
# Backend
black backend/
isort backend/

# Frontend
npm run format
```

## Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Production Considerations
- Use PostgreSQL for production database
- Set up proper environment variable management
- Configure HTTPS and security headers
- Set up monitoring and logging
- Use a production-grade ASGI server (e.g., Gunicorn with Uvicorn workers)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the API documentation at `/docs` endpoint
- Review the system design diagram in `/docs/system-design.md`
