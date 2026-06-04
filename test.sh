#!/bin/bash
# Quick test script for ATS Checker API

echo "🧪 Testing ATS Checker API..."
echo ""

# Test health check
echo "1️⃣ Testing /health endpoint..."
curl -s http://localhost:8000/health | jq .
echo ""

# Test score calculation
echo "2️⃣ Testing /api/score endpoint..."
curl -s -X POST http://localhost:8000/api/score \
  -H "Content-Type: application/json" \
  -d '{
    "resume_text": "Python Django JavaScript React SQL AWS Docker Kubernetes CI/CD",
    "jd_text": "Seeking Python developer with Django, React, SQL, and Docker. Must know Git and AWS. Kubernetes preferred."
  }' | jq .

echo ""
echo "✅ All tests completed!"
echo ""
echo "📊 Frontend available at: http://localhost:3000"
echo "🔌 Backend available at: http://localhost:8000"
echo "📖 API docs at: http://localhost:8000/docs"
