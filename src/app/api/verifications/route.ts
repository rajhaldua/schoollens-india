import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import type { ParentVerificationRecord } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ verifications: db.verifications });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDb();
  const school = db.schools.find((s) => s.id === body.schoolId);

  if (!school) {
    return NextResponse.json({ error: "Invalid school" }, { status: 400 });
  }

  const record: ParentVerificationRecord = {
    id: `ver-${Date.now()}`,
    schoolId: school.id,
    schoolName: school.name,
    relationshipType: body.relationshipType || "current_parent",
    verificationMethod: body.verificationMethod || "Fee Receipt (Redacted)",
    evidenceFilename: body.evidenceFilename || "uploaded_evidence.pdf",
    status: "pending",
    submittedAt: new Date().toISOString().slice(0, 10),
  };

  db.verifications.unshift(record);
  await writeDb(db);

  return NextResponse.json({ verification: record }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const db = await readDb();
  const record = db.verifications.find((v) => v.id === body.id);

  if (!record) {
    return NextResponse.json({ error: "Verification record not found" }, { status: 404 });
  }

  if (body.status === "verified" || body.status === "rejected") {
    record.status = body.status;
  }

  await writeDb(db);
  return NextResponse.json({ verification: record });
}
