import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session_id")?.value;

    if (sessionId) {
      // Invalidate the session in the database
      await prisma.session.update({
        where: { id: sessionId },
        data: { isValid: false },
      }).catch(() => {
        // Session may not exist, that's fine
      });
    }

    // Clear auth cookies
    cookieStore.delete("access_token");
    cookieStore.delete("session_id");

    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
