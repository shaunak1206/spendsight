# SpendSight AI - System Design

## Architecture Overview

SpendSight AI is a full-stack application that processes receipt images using AI and integrates with Square APIs for merchant validation and enrichment.

## System Components

### 1. Frontend (React)
- **Purpose**: User interface for receipt upload, viewing, and analytics
- **Technology**: React 18, Tailwind CSS, Recharts
- **Key Features**:
  - Responsive dashboard with spending insights
  - Drag-and-drop receipt upload
  - Interactive charts and visualizations
  - Real-time data updates

### 2. Backend API (FastAPI)
- **Purpose**: Core business logic and data processing
- **Technology**: FastAPI, Python 3.8+, SQLAlchemy
- **Key Features**:
  - RESTful API endpoints
  - JWT authentication
  - Receipt processing pipeline
  - Square API integration
  - Database operations

### 3. AI Processing Pipeline
- **OCR Engine**: Tesseract OCR for text extraction
- **Image Processing**: OpenCV for image preprocessing
- **LLM Processing**: OpenAI GPT-3.5-turbo for structured data extraction
- **Categorization**: AI-powered expense categorization
- **Anomaly Detection**: Pattern analysis algorithms

### 4. Square Integration
- **Merchant Search**: Validate merchants against Square database
- **Catalog Enrichment**: Match items with Square product catalog
- **Payment Links**: Generate split payment links
- **Analytics**: Merchant-specific insights

### 5. Database (PostgreSQL)
- **Purpose**: Store user data, receipts, and analytics
- **Schema**: Normalized design with users, receipts, and items tables
- **Features**: ACID compliance, indexing, relationships

## Data Flow

### Receipt Processing Flow

```mermaid
graph TD
    A[User Uploads Receipt] --> B[Image Preprocessing]
    B --> C[OCR Text Extraction]
    C --> D[LLM Parsing]
    D --> E[Square Merchant Search]
    E --> F[Square Catalog Enrichment]
    F --> G[AI Categorization]
    G --> H[Anomaly Detection]
    H --> I[Store in Database]
    I --> J[Return Structured Data]
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Login Request
    F->>B: POST /api/auth/login
    B->>D: Validate Credentials
    D-->>B: User Data
    B->>B: Generate JWT Token
    B-->>F: Token + User Info
    F->>F: Store Token
    F-->>U: Redirect to Dashboard
```

## API Design

### Core Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/parse-receipt` | Process receipt image | Yes |
| GET | `/api/receipts` | List user receipts | Yes |
| GET | `/api/receipts/{id}` | Get receipt details | Yes |
| POST | `/api/receipts/{id}/split` | Create split links | Yes |
| GET | `/api/insights` | Get spending insights | Yes |

### Request/Response Examples

#### Parse Receipt Request
```http
POST /api/parse-receipt
Content-Type: multipart/form-data
Authorization: Bearer <jwt_token>

file: <receipt_image>
```

#### Parse Receipt Response
```json
{
  "id": 123,
  "merchant": "Starbucks",
  "total_amount": 12.50,
  "category": "Food & Drink",
  "timestamp": "2024-01-15T10:30:00Z",
  "items": [
    {
      "name": "Grande Latte",
      "price": 4.50,
      "quantity": 1
    },
    {
      "name": "Blueberry Muffin",
      "price": 3.25,
      "quantity": 1
    }
  ],
  "square_merchant_id": "sq_merchant_123",
  "created_at": "2024-01-15T10:35:00Z"
}
```

## Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ RECEIPTS : has
    RECEIPTS ||--o{ RECEIPT_ITEMS : contains

    USERS {
        int id PK
        string email UK
        string hashed_password
        string full_name
        datetime created_at
        boolean is_active
    }

    RECEIPTS {
        int id PK
        int user_id FK
        string merchant
        float total_amount
        string category
        datetime timestamp
        text raw_text
        string square_merchant_id
        string square_location_id
        datetime created_at
    }

    RECEIPTS_ITEMS {
        int id PK
        int receipt_id FK
        string name
        float price
        int quantity
        string square_catalog_id
    }
```

## Security Considerations

### Authentication & Authorization
- JWT tokens with expiration
- Password hashing using bcrypt
- Protected API endpoints
- CORS configuration

### Data Protection
- Input validation and sanitization
- SQL injection prevention (SQLAlchemy ORM)
- File upload restrictions
- Environment variable security

### API Security
- Rate limiting (recommended for production)
- Request validation using Pydantic
- Error handling without sensitive data exposure

## Performance Considerations

### Backend Optimization
- Database indexing on frequently queried fields
- Connection pooling for database
- Async/await for I/O operations
- Caching for frequently accessed data

### Frontend Optimization
- Code splitting and lazy loading
- Image optimization for uploads
- Efficient re-rendering with React hooks
- Responsive design for mobile devices

### AI Processing
- Image preprocessing for better OCR accuracy
- Fallback parsing for LLM failures
- Batch processing capabilities
- Error handling and retry logic

## Scalability

### Horizontal Scaling
- Stateless backend design
- Database read replicas
- Load balancer configuration
- Microservices architecture (future)

### Vertical Scaling
- Database query optimization
- Memory management for image processing
- CPU optimization for AI processing
- Storage optimization for file uploads

## Monitoring & Logging

### Application Monitoring
- API endpoint monitoring
- Database performance metrics
- Error tracking and alerting
- User activity analytics

### Logging Strategy
- Structured logging with timestamps
- Different log levels (DEBUG, INFO, WARN, ERROR)
- Centralized log aggregation
- Security event logging

## Deployment Architecture

### Development Environment
- Local development with SQLite
- Hot reloading for both frontend and backend
- Environment variable management
- Docker support for easy setup

### Production Environment
- PostgreSQL database
- Redis for caching (recommended)
- Nginx reverse proxy
- SSL/TLS termination
- Container orchestration (Docker/Kubernetes)

## Future Enhancements

### Planned Features
- Real-time notifications
- Advanced analytics and ML insights
- Mobile application
- Third-party integrations (banks, accounting software)
- Multi-tenant support

### Technical Improvements
- GraphQL API
- Microservices architecture
- Event-driven architecture
- Advanced caching strategies
- Machine learning model training
