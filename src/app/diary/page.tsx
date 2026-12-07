import { Suspense } from "react";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { DiaryClient } from "@/components/diary-client";

async function DiaryContent() {
  await connection();
  const db = await readDb();
  return (
    <DiaryClient
      schools={db.schools}
      initialExpenses={db.expenses}
      initialVerifications={db.verifications}
    />
  );
}

export default function DiaryPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading expense diary...</div>}>
      <DiaryContent />
    </Suspense>
  );
}
