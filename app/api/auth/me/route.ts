import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth/jwt";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;
    const sessionId = cookieStore.get("session_id")?.value;

    if (!accessToken || !sessionId) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Verify JWT
    const payload = await verifyToken(accessToken);
    if (!payload || !payload.sub) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    // Verify session is still valid
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        device: true,
      },
    });

    if (!session || !session.isValid || session.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Session expired or revoked" },
        { status: 401 }
      );
    }

    // Fetch complete user data
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        devices: {
          orderBy: { lastActive: "desc" },
        },
        sessions: {
          where: { isValid: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        verified: user.verified,
        createdAt: user.createdAt,
      },
      session: {
        id: session.id,
        device: session.device
          ? {
              id: session.device.id,
              userAgent: session.device.userAgent,
              ipAddress: session.device.ipAddress,
              trusted: session.device.trusted,
              lastActive: session.device.lastActive,
            }
          : null,
        expiresAt: session.expiresAt,
        createdAt: session.createdAt,
      },
      devices: user.devices.map((d) => ({
        id: d.id,
        userAgent: d.userAgent,
        ipAddress: d.ipAddress,
        trusted: d.trusted,
        lastActive: d.lastActive,
      })),
      activeSessions: user.sessions.length,
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
