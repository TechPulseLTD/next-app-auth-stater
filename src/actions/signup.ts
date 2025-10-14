"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateRandomToken, hashToken, setAuthCookies } from "@/lib/auth";
import { validateSignup } from "@/lib/validation";
import { signupRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export async function signup(email: string, password: string, name?: string) {
  try {
    // Rate limiting
    const headersList = await headers();
    const clientIP = headersList.get('x-forwarded-for')?.split(',')[0] || 
                    headersList.get('x-real-ip') || 
                    'unknown';
    
    const isAllowed = await signupRateLimit.isAllowed(clientIP);
    if (!isAllowed) {
      throw new Error("Too many signup attempts. Please try again later.");
    }

    // Validate input
    const validatedData = validateSignup({ email, password, name });
    
    const existing = await prisma.user.findUnique({ 
      where: { email: validatedData.email } 
    });
    if (existing) {
      throw new Error("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    const user = await prisma.user.create({
      data: { 
        email: validatedData.email, 
        name: validatedData.name, 
        hashedPassword 
      },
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
  } catch (error) {
    // Re-throw specific errors
    if (error instanceof Error && (
      error.message.includes("Email already exists") ||
      error.message.includes("Too many")
    )) {
      throw error;
    }
    throw new Error("Failed to create account");
  }
}
