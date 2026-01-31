import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const productCount = await prisma.product.count();
  console.log(`Total products: ${productCount}`);
  
  const products = await prisma.product.findMany({
    take: 5,
    select: {
      id: true,
      sku: true,
      title: true,
      status: true,
      stockQuantity: true,
    }
  });
  
  console.log('First 5 products:');
  products.forEach(p => {
    console.log(`- ${p.sku}: ${p.title} (status: ${p.status}, stock: ${p.stockQuantity})`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
