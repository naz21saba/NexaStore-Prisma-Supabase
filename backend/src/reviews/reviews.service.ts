import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.review.findMany({
      orderBy: {
        id: "asc",
      },
    });
  }

  create(body: any) {
    return this.prisma.review.create({
      data: {
        name: body.name,
        comment: body.comment,
        rating: Number(body.rating) || 5,
      },
    });
  }

  async remove(id: number) {
    const review = await this.prisma.review.findUnique({
      where: {
        id,
      },
    });

    if (!review) {
      return {
        message: "Review not found",
      };
    }

    const deleted = await this.prisma.review.delete({
      where: {
        id,
      },
    });

    return {
      message: "Review deleted",
      review: deleted,
    };
  }
}
