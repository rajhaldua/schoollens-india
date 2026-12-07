import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const schoolId = String(body.schoolId || "");
  const db = await readDb();

  if (db.savedSchoolIds.includes(schoolId)) {
    db.savedSchoolIds = db.savedSchoolIds.filter((id) => id !== schoolId);
  } else {
    db.savedSchoolIds.push(schoolId);
  }

  await writeDb(db);
  return NextResponse.json({ savedSchoolIds: db.savedSchoolIds });
}
