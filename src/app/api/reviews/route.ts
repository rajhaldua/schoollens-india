import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import type { Review } from "@/lib/types";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const schoolId = req.nextUrl.searchParams.get("schoolId");
  const includePending = req.nextUrl.searchParams.get("includePending") === "true";

  const reviews = db.reviews.filter((r) => {
    if (schoolId && r.schoolId !== schoolId) return false;
    if (!includePending && r.moderationStatus !== "approved") return false;
    return true;
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDb();

  const school = db.schools.find((s) => s.id === body.schoolId);
  if (!school) {
    return NextResponse.json({ error: "Invalid schoolId" }, { status: 400 });
  }

  if (!body.pros?.trim() || !body.cons?.trim()) {
    return NextResponse.json(
      { error: "Both strengths and improvement feedback are required." },
      { status: 400 }
    );
  }

  const isVerified = db.verifications.some(
    (v) => v.schoolId === school.id && v.status === "verified"
  );

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    schoolId: school.id,
    schoolName: school.name,
    academicYear: body.academicYear || "2025-26",
    gradeBand: body.gradeBand || "Primary (Class 1–5)",
    relationship: body.relationship || "current_parent",
    ratings: {
      teaching: Number(body.ratings?.teaching ?? 4),
      teacherAttention: Number(body.ratings?.teacherAttention ?? 4),
      homework: Number(body.ratings?.homework ?? 3),
      academicPressure: Number(body.ratings?.academicPressure ?? 4),
      communication: Number(body.ratings?.communication ?? 4),
      infrastructure: Number(body.ratings?.infrastructure ?? 4),
      safety: Number(body.ratings?.safety ?? 4),
      extracurricular: Number(body.ratings?.extracurricular ?? 4),
      valueForMoney: Number(body.ratings?.valueForMoney ?? 4),
    },
    pros: body.pros.trim(),
    cons: body.cons.trim(),
    unexpectedExpensesNote: body.unexpectedExpensesNote?.trim() || undefined,
    wouldRecommend: Boolean(body.wouldRecommend ?? true),
    verifiedParent: isVerified,
    moderationStatus: "pending",
    helpfulCount: 0,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  db.reviews.unshift(newReview);
  await writeDb(db);

  return NextResponse.json(
    {
      review: newReview,
      message: "Review submitted to moderation queue. It will appear publicly once approved.",
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDb();
  const review = db.reviews.find((r) => r.id === body.reviewId);

  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  if (body.action === "helpful") {
    review.helpfulCount += 1;
  } else if (body.action === "moderate" && body.moderationStatus) {
    review.moderationStatus = body.moderationStatus;
  }

  await writeDb(db);
  return NextResponse.json({ review });
}
