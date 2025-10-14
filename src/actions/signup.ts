"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateRandomToken, hashToken, setAuthCookies } from "@/lib/auth";

export async function signup(email: string, password: string, name?: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already exists");

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, name, hashedPassword },
  });

  // Create session
  const sessionToken = await generateRandomToken(32);
  const sessionExpires = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.session.create({
    data: {
      sessionToken,
      userId: user.id,
      expiresAt: sessionExpires,
    },
  });

  // Create refresh token
  const refreshRaw = await generateRandomToken(64);
  const refreshHash = await hashToken(refreshRaw);
  const refreshExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      tokenHash: refreshHash,
      userId: user.id,
      expiresAt: refreshExpires,
    },
  });

  await setAuthCookies(sessionToken, sessionExpires, refreshRaw, refreshExpires);

  return { userId: user.id, email: user.email };
}
