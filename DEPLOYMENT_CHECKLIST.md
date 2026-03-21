# 🚀 Production Deployment Checklist for Railway

Use this checklist to ensure your SB Vision E-commerce application is properly configured for production deployment.

## 📋 Pre-Deployment Checklist

### 🔐 Security & Authentication
- [ ] **Strong NEXTAUTH_SECRET**: Generated a secure secret (32+ characters)
- [ ] **Environment Variables**: All sensitive data is in Railway environment variables, not code
- [ ] **eSewa Production**: Updated to production merchant codes and URLs
- [ ] **CORS Configuration**: Set proper allowed origins
- [ ] **Security Headers**: Configured in `next.config.js`

### 🗄️ Database & Data
- [ ] **Production Database**: PostgreSQL service added to Railway project
- [ ] **Database Backups**: Configured Railway database backups
- [ ] **Migration Strategy**: Confirmed migrations run automatically via `scripts/start.sh`
- [ ] **Seed Data**: Set `AUTO_SEED=false` in production
- [ ] **Connection Pooling**: Database connection limits optimized

### 💳 Payment Gateway
- [ ] **eSewa Production**: Merchant code and secret keys updated
- [ ] **Payment URLs**: Updated to production endpoints
- [ ] **Test Transactions**: Completed test payments in staging environment
- [ ] **Error Handling**: Payment failure scenarios tested

### 📧 Email & Communications  
- [ ] **SMTP Configuration**: Production email service configured
- [ ] **From Address**: Professional email address set
- [ ] **Email Templates**: All email templates tested
- [ ] **Error Notifications**: Admin email alerts configured

### 🌐 Domain & URLs
- [ ] **Custom Domain**: Added to Railway (if applicable)
- [ ] **SSL Certificate**: HTTPS enabled (automatic with Railway)
- [ ] **App URLs**: `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` updated
- [ ] **Redirects**: All callback URLs updated

### 🔧 Performance & Monitoring
- [ ] **Build Optimization**: Standalone output enabled in `next.config.js`
- [ ] **Image Optimization**: Domains configured for external images
- [ ] **Health Check**: `/api/health` endpoint accessible
- [ ] **Error Monitoring**: Consider adding Sentry or similar (optional)

### 🧪 Testing
- [ ] **Functionality Testing**: All core features tested in staging
- [ ] **Payment Flow**: End-to-end payment testing completed  
- [ ] **User Registration**: Email verification working
- [ ] **Admin Panel**: All admin functions accessible
- [ ] **Mobile Responsive**: Mobile experience verified

## 🚀 Deployment Steps

### 1. Environment Preparation
```bash
# Copy production environment template
cp .env.railway .env.railway.production
# Update with your actual production values
```

### 2. Railway Configuration
- [ ] PostgreSQL database service added
- [ ] All environment variables from `.env.railway` configured
- [ ] Custom domain configured (if applicable)
- [ ] Build and deploy commands verified

### 3. CI/CD Setup (Optional)
- [ ] GitHub repository connected to Railway
- [ ] GitHub Actions secrets configured:
  - `RAILWAY_TOKEN`
  - `RAILWAY_SERVICE_ID`
- [ ] Auto-deploy on main branch push enabled

### 4. First Deployment
- [ ] Initial deployment successful
- [ ] Database migrations completed
- [ ] Health check returns 200 status
- [ ] Admin user can login
- [ ] Basic functionality verified

## ✅ Post-Deployment Verification

### 🔍 Health & Status Checks
- [ ] **Health Endpoint**: `https://your-domain.railway.app/api/health` returns healthy status
- [ ] **Database**: Connection successful, tables created
- [ ] **Authentication**: NextAuth working with proper redirects
- [ ] **File Uploads**: Image uploads working (if using Railway volumes)

### 🧪 Functionality Tests
- [ ] **User Registration**: New user can register and verify email
- [ ] **Login/Logout**: Authentication flow working
- [ ] **Product Browsing**: Products displaying correctly
- [ ] **Cart Operations**: Add/remove items from cart
- [ ] **Checkout Process**: Complete order flow including payment
- [ ] **Admin Access**: Admin panel accessible and functional
- [ ] **Password Reset**: Email-based password reset working

### 📊 Performance Verification
- [ ] **Load Time**: Pages load within acceptable time
- [ ] **Database Performance**: Queries executing efficiently
- [ ] **Error Rates**: No significant error rates in logs
- [ ] **Memory Usage**: Application memory usage stable

## 🚨 Troubleshooting Common Issues

### Build Failures
```bash
# Check these common issues:
- Missing environment variables
- Database connection during build
- TypeScript errors
- Missing dependencies
```

### Runtime Errors
```bash
# Common fixes:
- Verify DATABASE_URL format
- Check NEXTAUTH_URL and app URLs
- Confirm all secrets are set
- Review Railway service logs
```

### Database Issues
```bash
# Database troubleshooting:
- Verify PostgreSQL service is running
- Check connection string permissions
- Confirm migrations completed
- Test database connectivity
```

## 📈 Ongoing Maintenance

### 🔄 Regular Tasks
- [ ] **Monitor Performance**: Regular performance checks
- [ ] **Security Updates**: Keep dependencies updated
- [ ] **Database Maintenance**: Regular backups verification
- [ ] **Log Monitoring**: Review error logs regularly

### 📊 Monitoring Setup (Optional)
- [ ] **Application Monitoring**: Sentry, LogRocket, or similar
- [ ] **Uptime Monitoring**: UptimeRobot, Pingdom, or similar 
- [ ] **Performance Monitoring**: Railway metrics + custom alerts
- [ ] **Business Metrics**: Sales, user activity tracking

## 🆘 Emergency Procedures

### 🚨 Rollback Plan
```bash
# If deployment issues occur:
1. Check Railway deployment logs
2. Revert to previous working deployment
3. Verify database state
4. Restore from backup if needed
```

### 📞 Support Contacts
- **Railway Support**: [Railway Discord](https://railway.app/discord)
- **Database Issues**: Railway database documentation
- **Application Issues**: Check GitHub issues or internal team

---

## ✅ Final Checklist Sign-off

**Deploy Ready**: All items checked and verified ✅  
**Date**: ___________  
**Deployed By**: ___________  
**Verified By**: ___________

**Production URL**: ___________________________  
**Admin Login**: Working ✅  
**Payment Gateway**: Tested ✅  
**Email System**: Working ✅  

🎉 **Deployment Complete!** Your SB Vision E-commerce application is live and ready for production use!