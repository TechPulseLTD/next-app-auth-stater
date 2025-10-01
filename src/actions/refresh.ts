"use server";

import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { generateRandomToken, hashToken, setAuthCookies, clearAuthCookies } from "@/lib/auth";

export async function refreshSession() {
  const cookieStore = await cookies();
  const refreshRaw = cookieStore.get("refresh")?.value;
  if (!refreshRaw) throw new Error("No refresh token");

  const refreshHash = hashToken(refreshRaw);
  const dbToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: refreshHash },
    include: { user: true },
  });

  if (!dbToken || dbToken.expiresAt < new Date() || dbToken.revokedAt) {
    await clearAuthCookies();
    throw new Error("Invalid refresh token");
  }

  // rotate refresh token
  const newRaw = await generateRandomToken(64);
  const newHash = hashToken(newRaw);
  const newExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const newToken = await prisma.refreshToken.create({
    data: {
      tokenHash: newHash,
      userId: dbToken.userId,
      expiresAt: newExpires,
      rotatedFromId: dbToken.id,
    },
  });

  await prisma.refreshToken.update({
    where: { id: dbToken.id },
    data: { revokedAt: new Date(), replacedById: newToken.id },
  });

  // create new session
  const sessionToken = await generateRandomToken(32);
  const sessionExpires = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.session.create({
    data: {
      sessionToken,
      userId: dbToken.userId,
      expiresAt: sessionExpires,
    },
  });

  await setAuthCookies(sessionToken, sessionExpires, newRaw, newExpires);

  return { userId: dbToken.user.id, email: dbToken.user.email };
}
