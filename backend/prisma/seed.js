"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("../src/generated/prisma/client");
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Run npm run setup:env first.");
}
const adapter = new adapter_pg_1.PrismaPg({
    connectionString,
});
const prisma = new client_1.PrismaClient({
    adapter,
});
async function main() {
    const products = [
        {
            name: "Minimal Watch",
            price: 59,
            category: "Accessories",
            description: "Clean everyday watch with a modern minimal design.",
        },
        {
            name: "Urban Sneakers",
            price: 84,
            category: "Footwear",
            description: "Comfortable sneakers made for casual everyday use.",
        },
        {
            name: "Classic Handbag",
            price: 72,
            category: "Bags",
            description: "Structured everyday bag with a polished finish.",
        },
        {
            name: "Studio Headphones",
            price: 96,
            category: "Electronics",
            description: "Comfortable over-ear headphones with a premium look.",
        },
    ];
    for (const product of products) {
        await prisma.product.upsert({
            where: {
                name: product.name,
            },
            update: product,
            create: product,
        });
    }
    const reviewCount = await prisma.review.count();
    if (reviewCount === 0) {
        await prisma.review.createMany({
            data: [
                {
                    name: "Ayesha Khan",
                    comment: "The layout is simple and shopping feels really easy.",
                    rating: 5,
                },
                {
                    name: "Hira Ahmed",
                    comment: "The product cards look clean and checkout is easy to understand.",
                    rating: 5,
                },
                {
                    name: "Noor Fatima",
                    comment: "Nice responsive design on mobile and desktop.",
                    rating: 4,
                },
            ],
        });
    }
    console.log("Database seeded successfully.");
    console.log("Products:", await prisma.product.count());
    console.log("Reviews:", await prisma.review.count());
}
main()
    .catch((error) => {
    console.error("Seed failed:");
    console.error(error);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map