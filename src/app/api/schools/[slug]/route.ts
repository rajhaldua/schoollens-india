import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = await readDb();
  const school = db.schools.find((s) => s.slug === slug || s.id === slug);

  if (!school) {
    return NextResponse.json({ error: "School not found" }, { status: 404 });
  }

  const reviews = db.reviews.filter(
    (r) => r.schoolId === school.id && r.moderationStatus === "approved"
  );

  return NextResponse.json({
    school,
    reviews,
    isSaved: db.savedSchoolIds.includes(school.id),
  });
}
