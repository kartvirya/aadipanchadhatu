# SB Vision E-commerce - Setup Guide

## Initial Setup Steps

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Prisma and @prisma/client
- NextAuth.js
- Zod for validation
- bcryptjs for password hashing
- And all other dependencies

### 2. Database Setup

1. **Create PostgreSQL Database**
   ```sql
   CREATE DATABASE sbvision;
   ```

2. **Configure Database URL**
   Update `.env` file with your database connection string:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/sbvision"
   ```

3. **Run Prisma Migrations**
   ```bash
   npm run db:migrate
   ```

4. **Generate Prisma Client**
   ```bash
   npm run db:generate
   ```

### 3. Environment Configuration

Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/sbvision"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-key-here"

# eSewa (Get from eSewa merchant portal)
ESEWA_MERCHANT_ID="your-merchant-id"
ESEWA_SECRET_KEY="your-secret-key"
ESEWA_API_URL="https://uat.esewa.com.np"  # Use production URL in production

# EliteLogistics (Get from EliteLogistics)
ELITELOGISTICS_API_KEY="your-api-key"
ELITELOGISTICS_API_URL="https://api.elitelogistics.com.np"

# App
APP_URL="http://localhost:3000"
```

**To generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 4. Create Admin User

After setting up the database, create an admin user. You can do this via Prisma Studio:

```bash
npm run db:studio
```

Or create a seed script in `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.create({
    data: {
      email: 'admin@sbvision.com.np',
      passwordHash: hashedPassword,
      fullName: 'Admin User',
      role: 'admin',
      emailVerified: true,
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

### 5. Start Development Server

```bash
npm run dev
```

Visit:
- Frontend: http://localhost:3000
- Admin Panel: http://localhost:3000/admin
- API: http://localhost:3000/api/v1

## API Integration Setup

### eSewa Integration

1. Register as a merchant with eSewa
2. Get your Merchant ID and Secret Key
3. Configure in `.env` file
4. Test with eSewa UAT environment first
5. Update to production URLs before going live

### EliteLogistics Integration

1. Contact EliteLogistics for API access
2. Get API key and endpoint URL
3. Configure in `.env` file
4. Test shipment creation and tracking

## File Upload Setup

By default, files are stored in `public/uploads/`. For production, consider:

1. **Cloudinary** (Recommended)
   - Sign up at cloudinary.com
   - Get your Cloudinary URL
   - Add to `.env`: `CLOUDINARY_URL="cloudinary://..."`

2. **AWS S3**
   - Set up S3 bucket
   - Configure AWS credentials
   - Update file upload service

## Production Deployment Checklist

- [ ] Set up production PostgreSQL database
- [ ] Configure all environment variables
- [ ] Run database migrations
- [ ] Set up file storage (Cloudinary/S3)
- [ ] Configure eSewa production credentials
- [ ] Configure EliteLogistics production API
- [ ] Set up SSL/HTTPS
- [ ] Configure domain (sbvision.com.np)
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Test all payment flows
- [ ] Test order fulfillment process

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check PostgreSQL is running
- Ensure database exists

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your domain
- Clear browser cookies

### Payment Integration Issues
- Verify eSewa credentials
- Check API URLs (UAT vs Production)
- Verify signature generation

### File Upload Issues
- Check upload directory permissions
- Verify file size limits
- Check disk space

## Next Steps

1. Customize branding and styling
2. Add product images
3. Configure shipping zones
4. Set up email notifications
5. Configure analytics
6. Set up monitoring
