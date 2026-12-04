import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const items = await this.prisma.cartItem.findMany({
      include: {
        product: true,
      },
      orderBy: {
        id: "asc",
      },
    });

    return items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: item.product.price,
      category: item.product.category,
      quantity: item.quantity,
    }));
  }

  async add(body: any) {
    const productId = Number(body.productId);
    const quantity = Number(body.quantity) || 1;

    const product =
      await this.prisma.product.findUnique({
        where: {
          id: productId,
        },
      });

    if (!product) {
      return {
        message: "Product not found",
      };
    }

    const existing =
      await this.prisma.cartItem.findUnique({
        where: {
          productId,
        },
      });

    let item;

    if (existing) {
      item = await this.prisma.cartItem.update({
        where: {
          productId,
        },
        data: {
          quantity: {
            increment: quantity,
          },
        },
        include: {
          product: true,
        },
      });

      return {
        message: "Cart quantity updated",
        item: this.formatItem(item),
      };
    }

    item = await this.prisma.cartItem.create({
      data: {
        productId,
        quantity,
      },
      include: {
        product: true,
      },
    });

    return {
      message: "Product added to cart",
      item: this.formatItem(item),
    };
  }

  async update(id: number, body: any) {
    const existing =
      await this.prisma.cartItem.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      return {
        message: "Cart item not found",
      };
    }

    const item = await this.prisma.cartItem.update({
      where: {
        id,
      },
      data: {
        quantity:
          body.quantity !== undefined
            ? Number(body.quantity)
            : undefined,
      },
      include: {
        product: true,
      },
    });

    return {
      message: "Cart item updated",
      item: this.formatItem(item),
    };
  }

  async remove(id: number) {
    const item =
      await this.prisma.cartItem.findUnique({
        where: {
          id,
        },
        include: {
          product: true,
        },
      });

    if (!item) {
      return {
        message: "Cart item not found",
      };
    }

    await this.prisma.cartItem.delete({
      where: {
        id,
      },
    });

    return {
      message: "Item removed from cart",
      item: this.formatItem(item),
    };
  }

  clearCart() {
    return this.prisma.cartItem.deleteMany();
  }

  private formatItem(item: any) {
    return {
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      price: item.product.price,
      category: item.product.category,
      quantity: item.quantity,
    };
  }
}
