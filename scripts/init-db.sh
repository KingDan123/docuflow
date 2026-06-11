#!/bin/bash

# DocuFlow Database Initialization Script

echo "🚀 Initializing DocuFlow Database..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL environment variable is not set"
    echo "Please set it in your .env file"
    exit 1
fi

echo "✓ DATABASE_URL found"

# Push schema to database
echo "📊 Pushing database schema..."
npx drizzle-kit push --force

if [ $? -eq 0 ]; then
    echo "✅ Database schema created successfully!"
    echo ""
    echo "You can now run: npm run dev"
else
    echo "❌ Failed to create database schema"
    exit 1
fi
