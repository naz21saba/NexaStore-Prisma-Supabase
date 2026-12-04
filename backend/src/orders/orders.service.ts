import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.order.findMany({
      include: {
        items: true,
      },
      orderBy: {
        id: "asc",
      },
    });
  }

  async checkout(body: any) {
    return this.prisma.$transaction(
      async (database) => {
        const cartItems =
          await database.cartItem.findMany({
            include: {
              product: true,
            },
            orderBy: {
              id: "asc",
            },
          });

        if (cartItems.length === 0) {
          return {
            message: "Cart is empty",
          };
        }

        let subtotal = 0;

        cartItems.forEach((item) => {
          subtotal +=
            item.product.price * item.quantity;
        });

        const shipping = 10;
        const tax = 8;

        const order = await database.order.create({
          data: {
            customerName: body.customerName,
            address: body.address,
            subtotal,
            shipping,
            tax,
            total: subtotal + shipping + tax,
            status: "Placed",
            items: {
              create: cartItems.map((item) => ({
                productId: item.productId,
                name: item.product.name,
                price: item.product.price,
                category: item.product.category,
                quantity: item.quantity,
              })),
            },
          },
          include: {
            items: true,
          },
        });

        await database.cartItem.deleteMany();

        return {
          message: "Order placed successfully",
          order,
        };
      },
    );
  }
}
