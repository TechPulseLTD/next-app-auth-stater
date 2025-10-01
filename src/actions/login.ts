"use server";

import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { generateRandomToken, hashToken, setAuthCookies } from "@/lib/auth";

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.hashedPassword) throw new Error("Invalid credentials");

  const valid = await bcrypt.compare(password, user.hashedPassword);
  if (!valid) throw new Error("Invalid credentials");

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
