const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  const category1 = await prisma.category.upsert({
    where: { name: 'Burgers' },
    update: {},
    create: {
      name: 'Burgers',
      image: 'burger.png',
      menuItems: {
        create: [
          { name: 'Classic Burger', description: 'Beef patty, lettuce, tomato', price: 9.99 },
          { name: 'Cheese Burger', description: 'Beef patty, cheese, lettuce, tomato', price: 10.99 },
        ]
      }
    }
  });

  const category2 = await prisma.category.upsert({
    where: { name: 'Pasta' },
    update: {},
    create: {
      name: 'Pasta',
      image: 'pasta.png',
      menuItems: {
        create: [
          { name: 'Spaghetti Bolognese', description: 'Classic italian pasta', price: 14.99 },
        ]
      }
    }
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
