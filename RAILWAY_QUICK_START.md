# 🚄 Railway Deployment Guide

Complete guide to deploy SB Vision E-commerce to Railway with full CI/CD automation.

## 🚀 Quick Start

### Option 1: Automated Script (Recommended)
```bash
./scripts/deploy-railway.sh
```

### Option 2: Manual Deployment
1. Install Railway CLI: `npm install -g @railway/cli`
2. Login: `railway login`
3. Initialize project: `railway init` or `railway link`
4. Deploy: `railway up`

## 📋 Prerequisites

- ✅ Node.js 18+ installed
- ✅ Railway account created
- ✅ GitHub repository with your code
- ✅ Environment variables configured

## 🔧 Configuration Files

| File | Purpose | Status |
|------|---------|--------|
| `railway.toml` | Railway platform configuration | ✅ Ready |
| `.github/workflows/deploy.yml` | GitHub Actions CI/CD | ✅ Ready |
| `Dockerfile` | Production container build | ✅ Ready |
| `scripts/start.sh` | Production startup script | ✅ Ready |
| `.env.railway` | Environment variables template | ✅ Ready |

## 🌍 Environment Variables

### Required Variables
Configure these in your Railway dashboard:

```env
# Database (Auto-configured by Railway)
DATABASE_URL=${{Postgres.DATABASE_URL}}

# Application URLs
NEXTAUTH_URL=${{RAILWAY_STATIC_URL}}
NEXT_PUBLIC_APP_URL=${{RAILWAY_STATIC_URL}}

# Authentication Secret (Generate a secure 32+ character string)
NEXTAUTH_SECRET=your-super-secret-key-minimum-32-characters-long

# eSewa Payment Gateway (Use sandbox values for testing)
NEXT_PUBLIC_ESEWA_MERCHANT_CODE=EPAYTEST
NEXT_PUBLIC_ESEWA_SUCCESS_URL=${{RAILWAY_STATIC_URL}}/api/esewa/success
NEXT_PUBLIC_ESEWA_FAILURE_URL=${{RAILWAY_STATIC_URL}}/api/esewa/failure
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
NEXT_PUBLIC_ESEWA_GATEWAY_URL=https://rc-epay.esewa.com.np/api/epay/main/v2/form

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@yourdomain.com
```

## 📊 Deployment Methods

### Method 1: GitHub Actions (Automatic)
1. Push code to GitHub
2. Actions automatically test and deploy
3. Monitor progress in GitHub Actions tab

### Method 2: Railway CLI (Manual)
1. Run `railway up` from project root
2. Monitor deployment in Railway dashboard

### Method 3: Railway Dashboard
1. Connect GitHub repository
2. Configure auto-deploy on push
3. Set environment variables

## 🔍 Health Monitoring

The application includes a health check endpoint:
- **URL**: `/api/health`
- **Purpose**: Monitor application and database status
- **Returns**: System information and database connectivity

## 📈 Performance Features

### Production Optimizations
- ✅ Standalone Next.js build (smaller container)
- ✅ Multi-stage Docker build
- ✅ Alpine Linux base image
- ✅ Prisma client optimization
- ✅ Security headers configured
- ✅ Image optimization enabled

### Database Management
- ✅ Automatic migrations on deployment
- ✅ Connection pooling
- ✅ Health monitoring
- ✅ Conditional seeding

## 🎯 Deployment Checklist

### Pre-Deployment
- [ ] Code tested locally
- [ ] Environment variables configured
- [ ] Database schema finalized
- [ ] Payment gateway settings verified

### Post-Deployment
- [ ] Health check passes (`/api/health`)
- [ ] Database migrations successful
- [ ] Authentication working
- [ ] Payment gateway functional
- [ ] Email notifications working
- [ ] Admin panel accessible

## 🛠️ Troubleshooting

### Common Issues

#### Build Failures
```bash
# Check build locally
npm run build

# Check type errors
npm run type-check

# Check linting
npm run lint
```

#### Database Issues
```bash
# Check database connection
railway run npm run db:check

# Reset database (careful!)
railway run npx prisma migrate reset

# View logs
railway logs
```

#### Environment Issues
```bash
# List all environment variables
railway variables

# Set a variable
railway variables set KEY=value

# Delete a variable
railway variables delete KEY
```

### Helpful Commands

```bash
# Railway CLI Usage
railway login              # Login to Railway
railway init               # Create new project
railway link               # Link to existing project
railway up                 # Deploy current directory
railway logs               # View application logs
railway shell              # Open shell in deployed environment
railway open               # Open Railway dashboard
railway status             # Check project status
railway domain             # Manage custom domains

# Project Management
npm run deploy:railway      # Deploy using Railway CLI
npm run db:migrate:deploy   # Run database migrations
npm run db:seed            # Seed database with sample data
npm run health:check       # Check application health
```

## 🔐 Security Considerations

### Production Security
- ✅ NEXTAUTH_SECRET configured with strong value
- ✅ Security headers implemented
- ✅ Environment variables properly secured
- ✅ Database connection encrypted
- ✅ No sensitive data in logs

### eSewa Integration
- 🧪 Currently configured for sandbox/testing
- ⚠️ Update merchant codes for production
- 🔒 Verify callback URLs are HTTPS

## 📚 Additional Resources

- [Railway Documentation](https://docs.railway.app/)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Prisma Railway Guide](https://www.prisma.io/docs/guides/deployment/deploy-to-railway)
- [eSewa Integration Guide](https://developer.esewa.com.np/)

## 🎉 Success!

Your SB Vision E-commerce platform is now deployed on Railway with:
- ✅ Automated CI/CD pipeline
- ✅ Database migrations
- ✅ Health monitoring
- ✅ Production optimizations
- ✅ Payment integration
- ✅ Admin dashboard

**Live URL**: Check your Railway dashboard for the deployed URL!

---

*Need help? Check the Railway dashboard logs or run `railway logs` for debugging information.*