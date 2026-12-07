import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import type { ExpenseEntry } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ expenses: db.expenses });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await readDb();

  const school = db.schools.find((s) => s.id === body.schoolId);
  if (!school) {
    return NextResponse.json({ error: "Select a valid school" }, { status: 400 });
  }

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount in INR" }, { status: 400 });
  }

  const entry: ExpenseEntry = {
    id: `exp-${Date.now()}`,
    schoolId: school.id,
    schoolName: school.name,
    academicYear: body.academicYear || "2025-26",
    category: body.category || "Tuition fees",
    amount,
    frequency: body.frequency || "annual",
    expenseDate: body.expenseDate || new Date().toISOString().slice(0, 10),
    description: body.description?.trim() || body.category,
    receiptFilename: body.receiptFilename || undefined,
    extractedByAi: Boolean(body.extractedByAi),
    sharingConsent: Boolean(body.sharingConsent),
    createdAt: new Date().toISOString().slice(0, 10),
  };

  db.expenses.unshift(entry);
  await writeDb(db);

  return NextResponse.json({ expense: entry }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const db = await readDb();
  db.expenses = db.expenses.filter((e) => e.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
