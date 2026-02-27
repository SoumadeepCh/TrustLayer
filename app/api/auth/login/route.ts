import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { hashPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { loginSchema } from "@/lib/validations";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    // Find user and their password credential
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        credentials: {
          where: { type: "PASSWORD" },
        },
      },
    });

    // Timing-safe: always verify even if user not found
    const credential = user?.credentials[0];
    const dummyHash = await hashPassword("dummy-password-for-timing-safety");
    const isValid = await verifyPassword(
      credential?.hash ?? dummyHash,
      password
    );

    if (!user || !credential || !isValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Extract device info from request
    const userAgent = request.headers.get("user-agent") ?? "unknown";
    const forwarded = request.headers.get("x-forwarded-for");
    const ipAddress = forwarded?.split(",")[0]?.trim() ?? "127.0.0.1";

    // Find or create device
    let device = await prisma.device.findFirst({
      where: {
        userId: user.id,
        userAgent,
        ipAddress,
      },
    });

    if (!device) {
      device = await prisma.device.create({
        data: {
          userId: user.id,
          userAgent,
          ipAddress,
        },
      });
    } else {
      await prisma.device.update({
        where: { id: device.id },
        data: { lastActive: new Date() },
      });
    }

    // Generate tokens
    const accessToken = await signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = await signRefreshToken({
      userId: user.id,
      sessionId: "", // will be updated after session creation
    });

    // Hash refresh token before storing
    const hashedRefresh = await hashPassword(refreshToken);

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        deviceId: device.id,
        refreshToken: hashedRefresh,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Set HTTP-only secure cookies
    const cookieStore = await cookies();

    cookieStore.set("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60, // 15 minutes
      path: "/",
    });

    cookieStore.set("session_id", session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
