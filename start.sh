#!/bin/bash

# SpendSight AI Startup Script

echo "🚀 Starting SpendSight AI..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file with your API keys before running again."
    echo "   Required: GEMINI_API_KEY, SQUARE_APPLICATION_ID, SQUARE_ACCESS_TOKEN"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Check if required environment variables are set
if [ -z "$GEMINI_API_KEY" ] || [ -z "$SQUARE_APPLICATION_ID" ] || [ -z "$SQUARE_ACCESS_TOKEN" ]; then
    echo "❌ Missing required environment variables in .env file"
    echo "   Please set: GEMINI_API_KEY, SQUARE_APPLICATION_ID, SQUARE_ACCESS_TOKEN"
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    exit 1
fi

# Check if Tesseract is installed
if ! command -v tesseract &> /dev/null; then
    echo "❌ Tesseract OCR is required but not installed."
    echo "   Install with: brew install tesseract (macOS) or apt-get install tesseract-ocr (Ubuntu)"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Create database tables
echo "🗄️  Setting up database..."
cd backend
python -c "from database import engine, Base; Base.metadata.create_all(bind=engine)"
cd ..

echo "🎉 Setup complete! Starting services..."

# Start backend in background
echo "🔧 Starting backend server..."
cd backend
python main.py &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend server..."
npm start &
FRONTEND_PID=$!

echo ""
echo "🌟 SpendSight AI is now running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for processes
wait
