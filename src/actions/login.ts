"use server";

import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { generateRandomToken, hashToken, setAuthCookies } from "@/lib/auth";
import { validateLogin } from "@/lib/validation";
import { loginRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

export async function login(email: string, password: string) {
  try {
    // Rate limiting
    const headersList = await headers();
    const clientIP = headersList.get('x-forwarded-for')?.split(',')[0] || 
                    headersList.get('x-real-ip') || 
                    'unknown';
    
    const isAllowed = await loginRateLimit.isAllowed(clientIP);
    if (!isAllowed) {
      throw new Error("Too many login attempts. Please try again later.");
    }

    // Validate input
    const validatedData = validateLogin({ email, password });
    
    const user = await prisma.user.findUnique({ 
      where: { email: validatedData.email } 
    });
    
    // Always return the same error message to prevent user enumeration
    if (!user || !user.hashedPassword) {
      throw new Error("Invalid credentials");
    }

    const valid = await bcrypt.compare(validatedData.password, user.hashedPassword);
    if (!valid) {
      throw new Error("Invalid credentials");
    }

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
    // Always return generic error to prevent information disclosure
    if (error instanceof Error && error.message.includes("Too many")) {
      throw error;
    }
    throw new Error("Invalid credentials");
  }
}
