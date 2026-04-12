const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sbvision.com.np' },
    update: {},
    create: {
      email: 'admin@sbvision.com.np',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      role: 'admin',
      emailVerified: true,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create test customer user
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@sbvision.com.np' },
    update: {},
    create: {
      email: 'customer@sbvision.com.np',
      passwordHash: customerPassword,
      fullName: 'Test Customer',
      role: 'customer',
      emailVerified: true,
    },
  });
  console.log('✅ Customer user created:', customer.email);

  // Create sample categories
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: { isPopular: true },
    create: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and accessories',
      isActive: true,
      displayOrder: 1,
      isPopular: true,
    },
  });
  console.log('✅ Category created: Electronics');

  const clothing = await prisma.category.upsert({
    where: { slug: 'clothing' },
    update: { isPopular: false },
    create: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Apparel and fashion items',
      isActive: true,
      displayOrder: 2,
      isPopular: false,
    },
  });
  console.log('✅ Category created: Clothing');

  // Create sample products
  const product1 = await prisma.product.upsert({
    where: { sku: 'PROD-001' },
    update: {},
    create: {
      sku: 'PROD-001',
      title: 'Sample Product 1',
      slug: 'sample-product-1',
      description: 'This is a sample product description',
      shortDescription: 'Sample product',
      price: 1000,
      discountedPrice: 800,
      stockQuantity: 50,
      lowStockThreshold: 10,
      status: 'published',
      categoryId: electronics.id,
      brand: 'Sample Brand',
    },
  });
  console.log('✅ Product created:', product1.title);

  const product2 = await prisma.product.upsert({
    where: { sku: 'PROD-002' },
    update: {},
    create: {
      sku: 'PROD-002',
      title: 'Sample Product 2',
      slug: 'sample-product-2',
      description: 'Another sample product',
      shortDescription: 'Sample product 2',
      price: 2000,
      stockQuantity: 30,
      lowStockThreshold: 10,
      status: 'published',
      categoryId: clothing.id,
    },
  });
  console.log('✅ Product created:', product2.title);

  // Create blog category
  const blogCategory = await prisma.blogCategory.upsert({
    where: { slug: 'news' },
    update: {},
    create: {
      name: 'News',
      slug: 'news',
      description: 'Latest news and updates',
    },
  });
  console.log('✅ Blog category created: News');

  // Create sample blog
  const blog = await prisma.blog.upsert({
    where: { slug: 'welcome-to-sb-vision' },
    update: {},
    create: {
      title: 'Welcome to SB Vision',
      slug: 'welcome-to-sb-vision',
      excerpt: 'Welcome to our e-commerce platform',
      content: 'This is a sample blog post content. Welcome to SB Vision e-commerce platform!',
      status: 'published',
      publishedAt: new Date(),
      authorId: admin.id,
      categories: {
        create: {
          category: {
            connect: { id: blogCategory.id },
          },
        },
      },
    },
  });
  console.log('✅ Blog created:', blog.title);

  // Create test coupon for checkout
  const now = new Date();
  const validFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const validUntil = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  await prisma.coupon.upsert({
    where: { code: 'SAVE10' },
    update: {},
    create: {
      code: 'SAVE10',
      discountType: 'percentage',
      discountValue: 10,
      minimumAmount: 500,
      maximumDiscount: 500,
      usageLimit: 100,
      validFrom,
      validUntil,
      isActive: true,
    },
  });
  console.log('✅ Test coupon created: SAVE10 (10% off, min Rs 500)');

  // Seed CMS content (banners, promotions, content blocks, testimonials)
  const seedContentManagement = require('./seed-content');
  await seedContentManagement(prisma);

  console.log('\n🎉 Database seed completed successfully!');
  console.log('\n📝 Login credentials:');
  console.log('   Admin: admin@sbvision.com.np / admin123');
  console.log('   Customer: customer@sbvision.com.np / customer123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
