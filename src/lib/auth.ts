"use server";

import { cookies } from "next/headers";
import crypto from "crypto";
import prisma from "@/lib/prisma";

const SESSION_COOKIE = "session";
const REFRESH_COOKIE = "refresh";
const SESSION_TTL = 15 * 60 * 1000; // 15 min
const REFRESH_TTL = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function generateRandomToken(bytes = 48) {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function setAuthCookies(sessionToken: string, sessionExpires: Date, refreshRaw: string, refreshExpires: Date) {
  const cookieStore = await cookies();

  (cookieStore).set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    expires: sessionExpires,
  });

  cookieStore.set(REFRESH_COOKIE, refreshRaw, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    expires: refreshExpires,
  });
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", { expires: new Date(0), path: "/" });
  cookieStore.set(REFRESH_COOKIE, "", { expires: new Date(0), path: "/" });
}

// Clean up expired sessions and refresh tokens
export async function cleanupExpiredTokens() {
  const now = new Date();
  
  // Delete expired sessions
  await prisma.session.deleteMany({
    where: {
      expiresAt: {
        lt: now
      }
    }
  });
  
  // Revoke expired refresh tokens
  await prisma.refreshToken.updateMany({
    where: {
      expiresAt: {
        lt: now
      },
      revokedAt: null
    },
    data: {
      revokedAt: now
    }
  });
}
