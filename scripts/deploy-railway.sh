#!/bin/bash

# 🚄 Railway Deployment Script for SB Vision E-commerce
# This script helps deploy the application to Railway with proper configuration

set -e

echo "🚄 SB Vision E-commerce - Railway Deployment Script"
echo "=================================================="

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI is not installed."
    echo "📦 Installing Railway CLI..."
    npm install -g @railway/cli
    echo "✅ Railway CLI installed successfully!"
fi

# Check if user is logged in
if ! railway whoami &> /dev/null; then
    echo "🔐 Please login to Railway:"
    railway login
fi

echo ""
echo "🔧 Configuration Options:"
echo "1) Deploy to existing Railway project"
echo "2) Create new Railway project and deploy"
read -p "Choose option (1 or 2): " option

if [ "$option" = "2" ]; then
    echo ""
    echo "🆕 Creating new Railway project..."
    railway init
    
    echo ""
    echo "🗄️ Adding PostgreSQL database..."
    echo "Please add a PostgreSQL database service in your Railway dashboard:"
    echo "1. Go to your Railway project dashboard"
    echo "2. Click '+ New Service'"
    echo "3. Select 'Database' → 'PostgreSQL'"
    echo ""
    read -p "Press Enter after adding the PostgreSQL service..."
    
elif [ "$option" = "1" ]; then
    echo ""
    echo "🔗 Linking to existing Railway project..."
    railway link
fi

echo ""
echo "🌍 Environment Variables Setup"
echo "=============================="

# Check if .env.railway exists
if [ -f ".env.railway" ]; then
    echo "📋 Found .env.railway template file."
    echo ""
    echo "⚠️  IMPORTANT: Configure these environment variables in Railway Dashboard:"
    echo ""
    
    # Display required variables
    echo "🔧 Required Variables:"
    echo "----------------------"
    echo "DATABASE_URL=\${{Postgres.DATABASE_URL}}"
    echo "NEXTAUTH_URL=\${{RAILWAY_STATIC_URL}}"
    echo "NEXTAUTH_SECRET=your-super-secret-key-32-chars-minimum"
    echo "NEXT_PUBLIC_APP_URL=\${{RAILWAY_STATIC_URL}}"
    echo ""
    
    echo "💳 Payment Gateway (Update with production values):"
    echo "---------------------------------------------------"
    grep -E "^(NEXT_PUBLIC_ESEWA|ESEWA_)" .env.railway | head -5
    echo ""
    
    echo "📧 Email Configuration (Optional):"
    echo "-----------------------------------"
    grep -E "^(SMTP_|EMAIL_)" .env.railway | head -5
    echo ""
    
    read -p "Have you configured all environment variables in Railway Dashboard? (y/N): " confirm
    if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
        echo ""
        echo "🌐 Opening Railway Dashboard..."
        echo "Configure your environment variables and run this script again."
        railway open
        exit 0
    fi
else
    echo "⚠️  .env.railway template not found. Using basic configuration."
fi

echo ""
echo "🚀 Deploying to Railway..."
echo "=========================="

# Check if build is successful
echo "🔧 Running pre-deployment checks..."

# Type check
echo "📝 Type checking..."
npm run type-check

# Build test
echo "🏗️  Testing build..."
npm run build

echo "✅ Pre-deployment checks passed!"

echo ""
echo "🚀 Deploying to Railway..."
railway up

echo ""
echo "🎉 Deployment initiated!"
echo "======================="

echo ""
echo "📊 Checking deployment status..."
railway status

echo ""
echo "🌐 Getting deployment URL..."
railway domain

echo ""
echo "🔍 Health check..."
RAILWAY_URL=$(railway domain 2>/dev/null | grep -o 'https://[^[:space:]]*' | head -1)

if [ -n "$RAILWAY_URL" ]; then
    echo "Checking: ${RAILWAY_URL}/api/health"
    
    # Wait a moment for deployment to settle
    echo "⏳ Waiting for deployment to stabilize..."
    sleep 30
    
    # Check health endpoint
    if curl -f -s "${RAILWAY_URL}/api/health" > /dev/null; then
        echo "✅ Application is healthy and running!"
        echo "🎯 Your application is live at: $RAILWAY_URL"
    else
        echo "⚠️  Health check failed. Application may still be starting up."
        echo "🔗 Check your Railway dashboard for deployment status."
    fi
else
    echo "⚠️  Could not retrieve deployment URL. Check Railway dashboard."
fi

echo ""
echo "🔗 Useful Commands:"
echo "==================="
echo "View logs:     railway logs"
echo "Open dashboard: railway open"
echo "Check status:  railway status"
echo "View domains:  railway domain"

echo ""
echo "📋 Next Steps:"
echo "==============="
echo "1. ✅ Verify your application at the deployed URL"
echo "2. 🧪 Test core functionality (login, payments, etc.)"
echo "3. 🔐 Update eSewa settings for production (if ready)"
echo "4. 📧 Test email notifications"
echo "5. 🌍 Configure custom domain (optional)"

echo ""
echo "🎉 Deployment complete! Happy selling! 🛍️"