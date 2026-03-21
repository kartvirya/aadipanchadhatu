# SB Vision E-commerce Platform

A comprehensive, production-ready e-commerce platform built with Next.js 16, TypeScript, PostgreSQL, and integrated with eSewa payment gateway and EliteLogistics for shipping.

## Project Information

- **Project Name**: SB Vision E-commerce Platform
- **Domain**: sbvision.com.np
- **Technology Stack**: Next.js 16 (App Router), TypeScript, PostgreSQL, NextAuth.js
- **Payment Gateway**: eSewa API
- **Logistics Provider**: EliteLogistics API

## Features

### Customer Features
- Product browsing and search
- Shopping cart with session persistence
- Wishlist functionality
- User authentication and profiles
- Order management and tracking
- Multiple payment methods (eSewa, COD)
- Address management
- Blog reading

### Admin Features
- Complete admin panel
- Product management (CRUD)
- Order management and tracking
- Inventory management with low stock alerts
- Blog management
- Category management
- Coupon management
- User management
- Dashboard with analytics

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **State Management**: Redux Toolkit
- **Payment**: eSewa API
- **Logistics**: EliteLogistics API

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextjs-ecommerce-template
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/sbvision"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-change-this-in-production"

   # eSewa
   ESEWA_MERCHANT_ID="your-merchant-id"
   ESEWA_SECRET_KEY="your-secret-key"
   ESEWA_API_URL="https://uat.esewa.com.np"

   # EliteLogistics
   ELITELOGISTICS_API_KEY="your-api-key"
   ELITELOGISTICS_API_URL="https://api.elitelogistics.com.np"

   # App
   APP_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate

   # Run migrations
   npm run db:migrate

   # (Optional) Seed the database
   npm run db:seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── (site)/              # Customer-facing pages
│   ├── admin/               # Admin panel pages
│   └── api/
│       └── v1/              # API routes
│           ├── products/    # Product APIs
│           ├── orders/     # Order APIs
│           ├── admin/      # Admin APIs
│           └── user/       # User APIs
├── components/
│   ├── admin/              # Admin components
│   └── ...                # Customer components
├── lib/
│   ├── db/                # Database utilities
│   ├── services/          # Business logic
│   ├── integrations/      # Third-party integrations
│   ├── validations/       # Zod schemas
│   └── utils/             # Utility functions
└── types/                 # TypeScript types
```

## API Documentation

### Public APIs

- `GET /api/v1/products` - List products
- `GET /api/v1/products/[id]` - Get product by ID
- `GET /api/v1/products/slug/[slug]` - Get product by slug
- `GET /api/v1/categories` - List categories
- `GET /api/v1/blogs` - List published blogs
- `POST /api/v1/cart/add` - Add to cart
- `GET /api/v1/cart` - Get cart
- `POST /api/v1/orders` - Create order

### Admin APIs

- `GET /api/v1/admin/products` - List all products
- `POST /api/v1/admin/products` - Create product
- `PUT /api/v1/admin/products/[id]` - Update product
- `GET /api/v1/admin/orders` - List all orders
- `GET /api/v1/admin/inventory` - Get inventory
- `GET /api/v1/admin/dashboard/stats` - Dashboard statistics

See the plan document for complete API documentation.

## Database Schema

The database schema is defined in `prisma/schema.prisma`. Key tables include:

- `users` - User accounts
- `products` - Product catalog
- `orders` - Customer orders
- `inventory_transactions` - Inventory tracking
- `blogs` - Blog posts
- `categories` - Product categories
- `coupons` - Discount coupons

## Payment Integration

### eSewa

The platform integrates with eSewa for online payments:

1. Customer initiates payment from order page
2. Redirects to eSewa payment page
3. eSewa redirects back with payment status
4. System verifies signature and updates order
5. Stock is automatically deducted on successful payment

### Cash on Delivery (COD)

For COD orders, stock is deducted immediately upon order creation.

## Logistics Integration

### EliteLogistics

- Shipping cost calculation
- Shipment creation
- Order tracking
- Status updates via webhooks

## Admin Panel

Access the admin panel at `/admin` (requires admin role):

- Dashboard with analytics
- Product management
- Order management
- Inventory management
- Blog management
- User management

## Security Features

- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- Rate limiting
- CSRF protection (NextAuth)
- Security headers
- Role-based access control

## Development

### Database Commands

```bash
# Generate Prisma client
npm run db:generate

# Create and run migrations
npm run db:migrate

# Open Prisma Studio
npm run db:studio

# Seed database
npm run db:seed
```

### Building for Production

```bash
npm run build
npm start
```

## Environment Variables

See `.env.example` for all required environment variables.

## Deployment

### 🚄 Railway (Recommended - with CI/CD)

Deploy with full CI/CD automation using Railway:

```bash
# Quick deployment (automated script)
./scripts/deploy-railway.sh

# Or manual deployment
railway login
railway init
railway up
```

**Features:**
- ✅ Automated CI/CD with GitHub Actions
- ✅ PostgreSQL database included
- ✅ Automatic migrations on deployment
- ✅ Production optimizations
- ✅ Health monitoring
- ✅ Docker containerization

📖 **Complete Guide:** [RAILWAY_QUICK_START.md](./RAILWAY_QUICK_START.md)

### Other Deployment Options

#### Vercel
```bash
npm run build
vercel --prod
```

#### Manual Server
```bash
# Build the application
npm run build

# Start production server
npm start
```

### Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Health check endpoint working (`/api/health`)
- [ ] Payment gateway configured
- [ ] Email services configured
- [ ] Admin access verified

### Production Monitoring

- **Health Check:** `/api/health`
- **Database Status:** Included in health endpoint
- **Application Logs:** Available through hosting platform
- **Performance:** Next.js analytics and monitoring
5. Configure eSewa and EliteLogistics API credentials

## Support

For issues and questions, please refer to the project documentation or contact the development team.

## License

[Your License Here]
