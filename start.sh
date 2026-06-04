#!/bin/bash
# Start both backend and frontend servers

echo "🚀 Starting Resume ATS Checker..."
echo ""

# Start Python backend
echo "Starting Python backend on port 8000..."
cd python-backend
source venv/bin/activate
python -m api.main &
BACKEND_PID=$!
echo "✓ Backend started (PID: $BACKEND_PID)"

# Wait a moment for backend to start
sleep 2

# Start Next.js frontend
echo "Starting Next.js frontend on port 3000..."
cd ../next-frontend
npm run dev &
FRONTEND_PID=$!
echo "✓ Frontend started (PID: $FRONTEND_PID)"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Both servers running!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📱 Frontend:  http://localhost:3000"
echo "🔌 API:       http://localhost:8000"
echo "📖 API Docs:  http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers..."
echo ""

# Keep the script running
wait
