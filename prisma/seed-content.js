const { PrismaClient } = require('@prisma/client');

async function seedContentManagement(prismaInstance) {
  const prisma = prismaInstance || new PrismaClient();
  console.log('🌱 Seeding content management data...');

  // Create site settings
  const settings = [
    // Company Information
    { key: 'company_name', value: 'SB Vision', type: 'text', group: 'company', isPublic: true },
    { key: 'company_slogan', value: 'Your Electronics Partner', type: 'text', group: 'company', isPublic: true },
    { key: 'contact_email', value: 'info@sbvision.com.np', type: 'email', group: 'contact', isPublic: true },
    { key: 'contact_phone', value: '9841759119', type: 'text', group: 'contact', isPublic: true },
    { key: 'contact_phone_2', value: '01-4535346', type: 'text', group: 'contact', isPublic: true },
    { key: 'contact_address', value: 'SB Vision — Store & warehouse (same location), Kathmandu, Nepal — 27.721728°N, 85.344256°E — https://www.google.com/maps/@27.721728,85.344256,14z', type: 'text', group: 'contact', isPublic: true },
    { key: 'company_address', value: 'SB Vision<br />Store & warehouse (same location)<br />Kathmandu, Nepal<br />27.721728°N, 85.344256°E', type: 'text', group: 'contact', isPublic: true },
    
    // Social Media Links
    { key: 'facebook_url', value: 'https://www.facebook.com/SurajElectronicsNepal', type: 'url', group: 'social', isPublic: true },
    { key: 'instagram_url', value: 'https://instagram.com/sbvision', type: 'url', group: 'social', isPublic: true },
    { key: 'twitter_url', value: 'https://twitter.com/sbvision', type: 'url', group: 'social', isPublic: true },
    
    // Business Settings
    { key: 'business_hours', value: '9:00 AM - 6:00 PM (Sun-Fri)', type: 'text', group: 'business', isPublic: true },
    { key: 'delivery_info', value: 'Free delivery within Kathmandu Valley', type: 'text', group: 'business', isPublic: true },
    { key: 'return_policy', value: '7-day return policy on electronics', type: 'text', group: 'business', isPublic: true },
    {
      key: 'warehouse_location',
      value: JSON.stringify({
        lat: 27.721728,
        lng: 85.344256,
        zoom: 14,
        addressLine: 'Kathmandu, Nepal',
        locationNote:
          'Our showroom, warehouse, and customer pickup share this address.',
      }),
      type: 'json',
      group: 'business',
      isPublic: true,
    },
    
    // Newsletter Settings
    { key: 'newsletter_title', value: "Don't Miss Out Latest Trends & Offers", type: 'text', group: 'newsletter', isPublic: true },
    { key: 'newsletter_description', value: 'Register to receive news about the latest offers & discount codes', type: 'text', group: 'newsletter', isPublic: true },

    // Footer (DynamicFooter reads public settings + content blocks)
    { key: 'copyright_text', value: 'SB Vision. All rights reserved', type: 'text', group: 'general', isPublic: true },
    { key: 'contact_section_title', value: 'Help & Support', type: 'text', group: 'general', isPublic: true },
    { key: 'account_menu_title', value: 'Account', type: 'text', group: 'general', isPublic: true },
    { key: 'quick_links_title', value: 'Quick links', type: 'text', group: 'general', isPublic: true },
    { key: 'payment_methods_title', value: 'We accept', type: 'text', group: 'general', isPublic: true },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {
        value: setting.value,
        type: setting.type,
        group: setting.group,
        isPublic: setting.isPublic,
      },
      create: setting,
    });
  }

  console.log('✅ Site settings created');

  // Delete existing hero banners so we can re-seed
  await prisma.banner.deleteMany({ where: { type: 'hero' } });

  // Create sample banners for hero section (1 main carousel + 2 side cards)
  const banners = [
    {
      type: 'hero',
      title: 'True Wireless Noise Cancelling Headphone',
      subtitle: '30% Sale Off',
      description: 'Premium quality headphones with advanced noise cancellation technology. Perfect for work, travel, and entertainment.',
      imageUrl: '/images/hero/hero-01.png',
      linkUrl: '/shop-with-sidebar?category=audio',
      buttonText: 'Shop Now',
      position: 'main',
      isActive: true,
      displayOrder: 1,
    },
    {
      type: 'hero',
      title: 'iPhone 14 Plus & 14 Pro Max',
      subtitle: 'limited time offer',
      description: 'Latest iPhone models with cutting-edge technology and sleek design.',
      imageUrl: '/images/hero/hero-02.png',
      linkUrl: '/shop-with-sidebar?category=mobile',
      buttonText: 'Shop Now',
      position: 'side',
      isActive: true,
      displayOrder: 2,
    },
    {
      type: 'hero',
      title: 'Wireless Headphone',
      subtitle: 'limited time offer',
      description: 'Premium wireless headphones with advanced noise cancellation.',
      imageUrl: '/images/hero/hero-01.png',
      linkUrl: '/shop-with-sidebar?category=audio',
      buttonText: 'Shop Now',
      position: 'side',
      isActive: true,
      displayOrder: 3,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.create({
      data: banner,
    });
  }

  console.log('✅ Hero banners created');

  // Create promotional banners
  const promotions = [
    {
      title: 'Apple iPhone 14 Plus',
      description: 'iPhone 14 has the same superspeedy chip that\'s in iPhone 13 Pro, A15 Bionic, with a 5‑core GPU, powers all the latest features.',
      discountType: 'percentage',
      discountValue: 30,
      imageUrl: '/images/promo/promo-01.png',
      linkUrl: '/shop-with-sidebar?search=iPhone+14',
      buttonText: 'Buy Now',
      backgroundColor: '#F5F5F7',
      textColor: '#000000',
      position: 'banner',
      isActive: true,
      displayOrder: 1,
    },
    {
      title: 'Workout At Home',
      description: 'Foldable Motorised Treadmill with advanced features for your home fitness journey.',
      discountType: 'percentage',
      discountValue: 20,
      imageUrl: '/images/promo/promo-02.png',
      linkUrl: '/shop-with-sidebar?search=treadmill',
      buttonText: 'Grab Now',
      backgroundColor: '#DBF4F3',
      textColor: '#000000',
      position: 'banner',
      isActive: true,
      displayOrder: 2,
    },
    {
      title: 'Apple Watch Ultra',
      description: 'The aerospace-grade titanium case strikes the perfect balance of everything.',
      discountType: 'percentage',
      discountValue: 40,
      imageUrl: '/images/promo/promo-03.png',
      linkUrl: '/shop-with-sidebar?search=Apple+Watch',
      buttonText: 'Shop Now',
      backgroundColor: '#FFECE1',
      textColor: '#000000',
      position: 'banner',
      isActive: true,
      displayOrder: 3,
    },
    {
      title: 'Havit H206d Gaming Headphone',
      description: "Don't Miss!! The Havit H206d is a wired PC headphone with premium sound quality.",
      discountType: 'percentage',
      discountValue: 25,
      imageUrl: '/images/countdown/countdown-01.png',
      linkUrl: '/shop-with-sidebar?search=Havit+headphone',
      buttonText: 'Buy Now',
      backgroundColor: '#D0E9F3',
      textColor: '#000000',
      position: 'countdown',
      isActive: true,
      displayOrder: 1,
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
  ];

  await prisma.promotion.deleteMany({});
  for (const promotion of promotions) {
    await prisma.promotion.create({
      data: promotion,
    });
  }

  console.log('✅ Promotional banners created');

  // Create content blocks
  const contentBlocks = [
    {
      identifier: 'newsletter-section',
      title: 'Newsletter',
      content: {
        title: "Don't Miss Out Latest Trends & Offers",
        description: 'Register to receive news about the latest offers & discount codes',
      },
      metadata: {},
      isActive: true,
    },
    {
      identifier: 'countdown_offer',
      title: 'Enhance Your Music Experience',
      content: {
        subtitle: "Don't Miss!!",
        description: 'The Havit H206d is a wired PC headphone with premium sound quality.',
        deadline: '2024-12-31T23:59:59Z',
        productName: 'Havit H206d Gaming Headphone',
        features: ['Premium Sound Quality', 'Comfortable Design', 'Gaming Optimized']
      },
      imageUrl: '/images/countdown/countdown-01.png',
      metadata: {
        backgroundColor: '#D0E9F3',
        buttonColor: '#158dcb',
        buttonText: 'Buy Now'
      },
      isActive: true,
    },
    {
      identifier: 'hero_features',
      title: 'Why Choose SB Vision',
      content: {
        features: [
          {
            icon: 'truck',
            title: 'Fast & Free Shipping',
            description: 'Free shipping on all orders over Rs 5000'
          },
          {
            icon: 'shield',
            title: 'Secure Payments',
            description: 'Your payment information is safe with us'
          },
          {
            icon: 'headphones',
            title: '24/7 Customer Support',
            description: 'Get help whenever you need it'
          },
          {
            icon: 'refresh',
            title: 'Easy Returns',
            description: '7-day hassle-free return policy'
          }
        ]
      },
      isActive: true,
    },
    {
      identifier: 'footer-social-links',
      title: 'Footer social links',
      content: [
        { name: 'Facebook', url: 'https://www.facebook.com/SurajElectronicsNepal', icon: 'facebook' },
        { name: 'Instagram', url: 'https://instagram.com/sbvision', icon: 'instagram' },
        { name: 'Twitter', url: 'https://twitter.com/sbvision', icon: 'twitter' },
      ],
      metadata: {},
      isActive: true,
    },
    {
      identifier: 'footer-account-menu',
      title: 'Footer account links',
      content: [
        { name: 'My Account', url: '/my-account' },
        { name: 'Login / Register', url: '/signin' },
        { name: 'Cart', url: '/cart' },
        { name: 'Wishlist', url: '/wishlist' },
        { name: 'Shop', url: '/shop-with-sidebar' },
      ],
      metadata: {},
      isActive: true,
    },
    {
      identifier: 'footer-quick-links',
      title: 'Footer quick links',
      content: [
        { name: 'About Us', url: '/about' },
        { name: 'Privacy Policy', url: '/privacy-policy' },
        { name: 'Refund Policy', url: '/refund-policy' },
        { name: 'Terms of Use', url: '/terms-of-use' },
        { name: 'Blog', url: '/blogs/blog-grid' },
        { name: "FAQ's", url: '/faq' },
        { name: 'Contact', url: '/contact' },
      ],
      metadata: {},
      isActive: true,
    },
    {
      identifier: 'footer-payment-methods',
      title: 'Footer payment methods',
      content: [{ name: 'eSewa', image: '/images/esewa.png', width: 140, height: 44 }],
      metadata: {},
      isActive: true,
    },
  ];

  for (const block of contentBlocks) {
    await prisma.contentBlock.upsert({
      where: { identifier: block.identifier },
      update: {
        title: block.title,
        content: block.content,
        metadata: block.metadata ?? {},
        isActive: block.isActive,
        ...(block.imageUrl ? { imageUrl: block.imageUrl } : {}),
      },
      create: block,
    });
  }

  await prisma.contentBlock.upsert({
    where: { identifier: 'about_page' },
    create: {
      identifier: 'about_page',
      title: 'About Us page',
      content: { about: {} },
      isActive: true,
    },
    update: {
      title: 'About Us page',
      isActive: true,
    },
  });

  await prisma.contentBlock.upsert({
    where: { identifier: 'certifications_achievements_page' },
    create: {
      identifier: 'certifications_achievements_page',
      title: 'Certifications & Achievements page',
      content: { certificationsAchievements: {} },
      isActive: true,
    },
    update: {
      title: 'Certifications & Achievements page',
      isActive: true,
    },
  });

  console.log('✅ Content blocks created');

  // Create testimonials
  await prisma.testimonial.deleteMany({});
  const testimonials = [
    {
      customerName: 'John Doe',
      customerRole: 'Verified Buyer',
      customerImage: '/images/testimonials/avatar-1.png',
      review: 'Excellent quality products and fast delivery. SB Vision has become my go-to for electronics in Nepal.',
      rating: 5,
      displayOrder: 1,
      isActive: true,
    },
    {
      customerName: 'Sarah Smith',
      customerRole: 'Tech Enthusiast',
      customerImage: '/images/testimonials/avatar-2.png',
      review: 'Great customer service and competitive prices. Highly recommend for anyone looking for electronics.',
      rating: 5,
      displayOrder: 2,
      isActive: true,
    },
    {
      customerName: 'Ram Sharma',
      customerRole: 'Business Owner',
      customerImage: '/images/testimonials/avatar-3.png',
      review: 'Bulk orders were handled professionally. SB Vision delivered on time with proper packaging.',
      rating: 5,
      displayOrder: 3,
      isActive: true,
    },
  ];
  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t });
  }
  console.log('✅ Testimonials created');

  console.log('🎉 Content management data seeded successfully!');
}

module.exports = seedContentManagement;

// Run if called directly
if (require.main === module) {
  seedContentManagement()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}