import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const action = String(body.action || "");

  if (action === "send_otp") {
    const channel = body.channel === "phone" ? "phone" : "email";
    const target = String(body.target || "").trim();
    if (!target) {
      return NextResponse.json(
        { error: `Please enter a valid ${channel}.` },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      mode: process.env.NEXT_PUBLIC_SUPABASE_URL ? "supabase" : "local_pilot_otp",
      demoOtp: "123456",
      message: `Verification code sent to ${target}. (Pilot demo code: 123456)`,
    });
  }

  if (action === "verify_otp" || action === "google_signin") {
    const method =
      action === "google_signin"
        ? "Google OAuth"
        : body.channel === "phone"
        ? "Phone OTP"
        : "Email OTP";

    if (action === "verify_otp") {
      const code = String(body.code || "").trim();
      if (code.length !== 6) {
        return NextResponse.json(
          { error: "Enter the 6-digit verification code." },
          { status: 400 }
        );
      }
    }

    const db = await readDb();
    if (body.preferences) {
      db.parentProfile = {
        ...db.parentProfile,
        city: body.preferences.city || db.parentProfile.city,
        locality: body.preferences.locality || db.parentProfile.locality,
        preferredBoard: body.preferences.preferredBoard || db.parentProfile.preferredBoard,
        targetGrade: body.preferences.targetGrade || db.parentProfile.targetGrade,
        annualBudget: Number(body.preferences.annualBudget || db.parentProfile.annualBudget),
      };
      await writeDb(db);
    }

    return NextResponse.json({
      ok: true,
      user: {
        authenticated: true,
        method,
        identifier: body.target || "parent@schoollens.in",
        profile: db.parentProfile,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
