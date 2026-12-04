import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async signup(body: any) {
    const existingUser =
      await this.prisma.user.findUnique({
        where: {
          email: body.email,
        },
      });

    if (existingUser) {
      return {
        message: "Email already exists",
      };
    }

    const user = await this.prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: body.password,
      },
    });

    return {
      message: "Signup successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async login(body: any) {
    const user = await this.prisma.user.findFirst({
      where: {
        email: body.email,
        password: body.password,
      },
    });

    if (!user) {
      return {
        message: "Invalid email or password",
      };
    }

    return {
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
      orderBy: {
        id: "asc",
      },
    });
  }
}
