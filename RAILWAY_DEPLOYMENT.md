# 🚄 Railway Deployment Guide for SB Vision E-commerce

This guide will help you deploy the SB Vision E-commerce application to Railway with automated CI/CD.

## 📋 Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Your code should be pushed to a GitHub repository
3. **Environment Variables**: Prepare your production environment variables

## 🚀 Quick Deployment Steps

### 1. Connect to Railway

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository
5. Railway will automatically detect it's a Next.js project

### 2. Add PostgreSQL Database

1. In your Railway project, click **"+ New Service"**
2. Select **"Database"** → **"PostgreSQL"**
3. Railway will create a database and provide connection details

### 3. Configure Environment Variables

In your Railway project settings, add these environment variables:

#### 🔧 Required Variables

```bash
# Database (automatically provided by Railway)
DATABASE_URL=${{Postgres.DATABASE_URL}}

# NextAuth Configuration
NEXTAUTH_URL=${{RAILWAY_STATIC_URL}}
NEXTAUTH_SECRET="your-super-secret-key-at-least-32-characters"

# App Configuration  
NEXT_PUBLIC_APP_URL=${{RAILWAY_STATIC_URL}}

# eSewa Payment Gateway
NEXT_PUBLIC_ESEWA_MERCHANT_CODE="EPAYTEST"  # Use your production code
ESEWA_MERCHANT_ID="EPAYTEST"
ESEWA_SECRET_KEY="your-esewa-secret-key"
ESEWA_API_URL="https://uat.esewa.com.np"  # Production: https://esewa.com.np
NEXT_PUBLIC_ESEWA_PAYMENT_URL="https://uat.esewa.com.np/epay/main"

# Email Configuration (Optional)
SMTP_HOST="your-smtp-host"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@domain.com"
SMTP_PASS="your-email-password"
EMAIL_FROM="noreply@yourdomain.com"

# Business Information
WAREHOUSE_PHONE="your-warehouse-phone"
COMPANY_PHONE="your-company-phone"

# Production Optimizations
NODE_ENV="production"
AUTO_SEED="false"  # Set to true if you want automatic seeding
```

### 4. Set Up CI/CD (Optional but Recommended)

To enable automated deployments with GitHub Actions:

1. Go to your **Railway Project Settings** → **Tokens**
2. Generate a new token and copy it
3. In your **GitHub Repository** → **Settings** → **Secrets and variables** → **Actions**
4. Add these secrets:
   - `RAILWAY_TOKEN`: Your Railway token
   - `RAILWAY_SERVICE_ID`: Your service ID (found in Railway service settings)

### 5. Deploy

Railway will automatically deploy when you push to your main branch.

## 🔧 Manual Deployment Commands

If you prefer manual deployment:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Link to your project
railway link

# Deploy
railway up
```

## 📊 Database Setup

Railway will automatically run migrations when you deploy. The startup script handles:

1. **Database migrations**: `prisma migrate deploy`
2. **Prisma client generation**: `prisma generate`
3. **Database seeding** (if `AUTO_SEED=true`)

## 🌍 Custom Domain (Optional)

1. In Railway project settings → **Domains**
2. Add your custom domain
3. Update `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to use your domain

## 🔍 Monitoring & Logs

- **Logs**: Railway Dashboard → Your Project → **Deployments** → **View Logs**
- **Metrics**: Available in the Railway dashboard
- **Database**: Use Railway's built-in database tools or connect with your preferred client

## 🚨 Production Checklist

Before going live:

- [ ] Update eSewa settings to production values
- [ ] Set strong `NEXTAUTH_SECRET`
- [ ] Configure SMTP for email notifications
- [ ] Set up custom domain and SSL
- [ ] Update CORS and security settings
- [ ] Test payment gateway integration
- [ ] Set up error monitoring (optional)
- [ ] Configure backup strategy for database

## 🛠 Troubleshooting

### Build Failures
- Check that all environment variables are set
- Ensure `DATABASE_URL` is properly configured
- Verify Node.js version compatibility (18+)

### Database Issues
- Confirm PostgreSQL service is running
- Check database connection string format
- Verify migration files are included in deployment

### Runtime Errors
- Check Railway service logs
- Verify environment variables are accessible
- Ensure all required secrets are configured

## 📞 Support

- **Railway Docs**: [docs.railway.app](https://docs.railway.app)
- **Railway Discord**: [railway.app/discord](https://railway.app/discord)
- **GitHub Issues**: Create an issue in your repository

---

## 🎯 Advanced Configuration

### Environment-Specific Settings

You can create multiple Railway environments (staging/production) with different variables:

1. Create multiple services in Railway
2. Set different environment variables for each
3. Deploy different branches to different environments

### Performance Optimization

The configuration includes:
- **Standalone builds** for smaller Docker images
- **Image optimization** for better performance  
- **Security headers** for enhanced security
- **Database connection pooling** (configured in Prisma)

Your application will be production-ready with these configurations! 🚀