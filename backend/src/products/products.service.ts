import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany({
      orderBy: {
        id: "asc",
      },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!product) {
      return {
        message: "Product not found",
      };
    }

    return product;
  }

  create(body: any) {
    return this.prisma.product.create({
      data: {
        name: body.name,
        price: Number(body.price),
        category: body.category,
        description: body.description || "",
      },
    });
  }

  async update(id: number, body: any) {
    const product = await this.prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!product) {
      return {
        message: "Product not found",
      };
    }

    return this.prisma.product.update({
      where: {
        id,
      },
      data: {
        name: body.name ?? undefined,
        price:
          body.price !== undefined
            ? Number(body.price)
            : undefined,
        category: body.category ?? undefined,
        description: body.description ?? undefined,
      },
    });
  }

  async remove(id: number) {
    const product = await this.prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!product) {
      return {
        message: "Product not found",
      };
    }

    const deleted = await this.prisma.product.delete({
      where: {
        id,
      },
    });

    return {
      message: "Product deleted",
      product: deleted,
    };
  }
}
