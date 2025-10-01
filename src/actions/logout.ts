"use server";

import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { clearAuthCookies, hashToken } from "@/lib/auth";

export async function logout() {
  const cookieStore = await cookies();

  const sessionToken = cookieStore.get("session")?.value;
  const refreshRaw = cookieStore.get("refresh")?.value;

  if (sessionToken) {
    await prisma.session.deleteMany({ where: { sessionToken } });
  }

  if (refreshRaw) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: await hashToken(refreshRaw) },
      data: { revokedAt: new Date() },
    });
  }

  await clearAuthCookies();
}
