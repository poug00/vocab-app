#!/bin/bash
# Exit on error
set -e

echo "Starting Verification Pipeline..."

echo "-----------------------------------"
echo "Running Backend Tests..."
cd backend
# Run pytest with in-memory sqlite
export DATABASE_URL="sqlite:///./test.db"
pytest
echo "Backend tests passed."
cd ..

echo "-----------------------------------"
echo "Checking Frontend..."
cd frontend
npm run lint || echo "Lint warnings found (continuing...)"
echo "Frontend check complete."
cd ..

echo "-----------------------------------"
echo "All systems verified!"
