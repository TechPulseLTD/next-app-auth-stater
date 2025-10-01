"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function signup(email: string, password: string, name?: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already exists");

  const hashedPassword = await bcrypt.hash(password, 12);

  return prisma.user.create({
    data: { email, name, hashedPassword },
  });
}
