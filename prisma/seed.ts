import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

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
    update: {},
    create: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and accessories',
      isActive: true,
      displayOrder: 1,
    },
  });
  console.log('✅ Category created: Electronics');

  const clothing = await prisma.category.upsert({
    where: { slug: 'clothing' },
    update: {},
    create: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Apparel and fashion items',
      isActive: true,
      displayOrder: 2,
    },
  });
  console.log('✅ Category created: Clothing');

  // Create more categories
  const furniture = await prisma.category.upsert({
    where: { slug: 'furniture' },
    update: {},
    create: {
      name: 'Furniture',
      slug: 'furniture',
      description: 'Home and office furniture',
      isActive: true,
      displayOrder: 3,
    },
  });

  const books = await prisma.category.upsert({
    where: { slug: 'books' },
    update: {},
    create: {
      name: 'Books',
      slug: 'books',
      description: 'Books and literature',
      isActive: true,
      displayOrder: 4,
    },
  });

  const sports = await prisma.category.upsert({
    where: { slug: 'sports' },
    update: {},
    create: {
      name: 'Sports & Outdoors',
      slug: 'sports',
      description: 'Sports equipment and outdoor gear',
      isActive: true,
      displayOrder: 5,
    },
  });

  console.log('✅ Additional categories created');

  // Create sample products
  const products = [
    {
      sku: 'ELEC-001',
      title: 'Wireless Bluetooth Headphones',
      slug: 'wireless-bluetooth-headphones',
      description: 'High-quality wireless headphones with noise cancellation',
      shortDescription: 'Premium wireless headphones',
      price: 4500,
      discountedPrice: 3500,
      stockQuantity: 50,
      status: 'published',
      categoryId: electronics.id,
      brand: 'TechPro',
    },
    {
      sku: 'ELEC-002',
      title: 'Smart Watch Series 5',
      slug: 'smart-watch-series-5',
      description: 'Feature-packed smartwatch with health tracking',
      shortDescription: 'Advanced smartwatch',
      price: 8900,
      discountedPrice: 7500,
      stockQuantity: 30,
      status: 'published',
      categoryId: electronics.id,
      brand: 'TechPro',
    },
    {
      sku: 'ELEC-003',
      title: 'Portable Power Bank 20000mAh',
      slug: 'portable-power-bank-20000mah',
      description: 'High capacity power bank for all your devices',
      shortDescription: 'Fast charging power bank',
      price: 2500,
      discountedPrice: 1999,
      stockQuantity: 100,
      status: 'published',
      categoryId: electronics.id,
      brand: 'PowerMax',
    },
    {
      sku: 'ELEC-004',
      title: 'USB-C Fast Charger 65W',
      slug: 'usb-c-fast-charger-65w',
      description: 'Universal fast charger with USB-C port',
      shortDescription: 'Fast charging adapter',
      price: 1800,
      stockQuantity: 75,
      status: 'published',
      categoryId: electronics.id,
      brand: 'PowerMax',
    },
    {
      sku: 'ELEC-005',
      title: 'Wireless Mouse Gaming RGB',
      slug: 'wireless-mouse-gaming-rgb',
      description: 'Ergonomic gaming mouse with RGB lighting',
      shortDescription: 'Gaming mouse',
      price: 3200,
      discountedPrice: 2800,
      stockQuantity: 45,
      status: 'published',
      categoryId: electronics.id,
      brand: 'GameGear',
    },
    {
      sku: 'CLOTH-001',
      title: 'Cotton T-Shirt - Navy Blue',
      slug: 'cotton-tshirt-navy-blue',
      description: '100% cotton comfortable t-shirt',
      shortDescription: 'Premium cotton tee',
      price: 899,
      discountedPrice: 699,
      stockQuantity: 120,
      status: 'published',
      categoryId: clothing.id,
      brand: 'StyleCo',
    },
    {
      sku: 'CLOTH-002',
      title: 'Denim Jeans - Classic Fit',
      slug: 'denim-jeans-classic-fit',
      description: 'Durable denim jeans with classic fit',
      shortDescription: 'Classic denim jeans',
      price: 2500,
      discountedPrice: 1999,
      stockQuantity: 80,
      status: 'published',
      categoryId: clothing.id,
      brand: 'StyleCo',
    },
    {
      sku: 'CLOTH-003',
      title: 'Leather Jacket - Black',
      slug: 'leather-jacket-black',
      description: 'Genuine leather jacket with premium finish',
      shortDescription: 'Premium leather jacket',
      price: 8500,
      discountedPrice: 7200,
      stockQuantity: 25,
      status: 'published',
      categoryId: clothing.id,
      brand: 'LuxFashion',
    },
    {
      sku: 'CLOTH-004',
      title: 'Running Shoes - Sport Edition',
      slug: 'running-shoes-sport-edition',
      description: 'Lightweight running shoes for athletes',
      shortDescription: 'Athletic running shoes',
      price: 4500,
      discountedPrice: 3800,
      stockQuantity: 60,
      status: 'published',
      categoryId: clothing.id,
      brand: 'SportFit',
    },
    {
      sku: 'FURN-001',
      title: 'Ergonomic Office Chair',
      slug: 'ergonomic-office-chair',
      description: 'Comfortable office chair with lumbar support',
      shortDescription: 'Premium office chair',
      price: 12000,
      discountedPrice: 9500,
      stockQuantity: 20,
      status: 'published',
      categoryId: furniture.id,
      brand: 'OfficePro',
    },
    {
      sku: 'FURN-002',
      title: 'Standing Desk Adjustable',
      slug: 'standing-desk-adjustable',
      description: 'Height-adjustable standing desk',
      shortDescription: 'Adjustable standing desk',
      price: 18000,
      discountedPrice: 15500,
      stockQuantity: 15,
      status: 'published',
      categoryId: furniture.id,
      brand: 'OfficePro',
    },
    {
      sku: 'FURN-003',
      title: 'Bookshelf 5-Tier Wooden',
      slug: 'bookshelf-5tier-wooden',
      description: 'Spacious wooden bookshelf with 5 tiers',
      shortDescription: '5-tier bookshelf',
      price: 6500,
      stockQuantity: 30,
      status: 'published',
      categoryId: furniture.id,
      brand: 'HomeStyle',
    },
    {
      sku: 'BOOK-001',
      title: 'The Art of Programming',
      slug: 'art-of-programming',
      description: 'Comprehensive guide to programming',
      shortDescription: 'Programming guide',
      price: 1500,
      discountedPrice: 1200,
      stockQuantity: 50,
      status: 'published',
      categoryId: books.id,
      brand: 'TechBooks',
    },
    {
      sku: 'BOOK-002',
      title: 'Business Strategy Handbook',
      slug: 'business-strategy-handbook',
      description: 'Essential strategies for business success',
      shortDescription: 'Business handbook',
      price: 1800,
      stockQuantity: 40,
      status: 'published',
      categoryId: books.id,
      brand: 'BusinessPro',
    },
    {
      sku: 'SPORT-001',
      title: 'Yoga Mat Premium - 6mm',
      slug: 'yoga-mat-premium-6mm',
      description: 'Non-slip yoga mat with carrying strap',
      shortDescription: 'Premium yoga mat',
      price: 1500,
      discountedPrice: 1200,
      stockQuantity: 70,
      status: 'published',
      categoryId: sports.id,
      brand: 'FitLife',
    },
    {
      sku: 'SPORT-002',
      title: 'Dumbbell Set 20kg',
      slug: 'dumbbell-set-20kg',
      description: 'Adjustable dumbbell set for home gym',
      shortDescription: 'Adjustable dumbbells',
      price: 5500,
      discountedPrice: 4800,
      stockQuantity: 35,
      status: 'published',
      categoryId: sports.id,
      brand: 'FitLife',
    },
    {
      sku: 'SPORT-003',
      title: 'Resistance Bands Set',
      slug: 'resistance-bands-set',
      description: 'Set of 5 resistance bands for workout',
      shortDescription: 'Resistance bands',
      price: 1200,
      discountedPrice: 999,
      stockQuantity: 90,
      status: 'published',
      categoryId: sports.id,
      brand: 'FitLife',
    },
  ];

  for (const productData of products) {
    await prisma.product.upsert({
      where: { sku: productData.sku },
      update: {},
      create: productData,
    });
  }
  console.log(`✅ Created ${products.length} products`);

  // Create sample product images
  const sampleProducts = await prisma.product.findMany({ take: 5 });
  for (const product of sampleProducts) {
    await prisma.productImage.createMany({
      data: [
        {
          productId: product.id,
          imageUrl: '/images/products/product-01.png',
          altText: product.title,
          displayOrder: 1,
          isPrimary: true,
        },
        {
          productId: product.id,
          imageUrl: '/images/products/product-02.png',
          altText: `${product.title} - view 2`,
          displayOrder: 2,
          isPrimary: false,
        },
      ],
      skipDuplicates: true,
    });
  }
  console.log('✅ Product images created');

  const product1 = await prisma.product.findFirst({ where: { sku: 'ELEC-001' } });
  const product2 = await prisma.product.findFirst({ where: { sku: 'CLOTH-001' } });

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
