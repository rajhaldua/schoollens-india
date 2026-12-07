import { Suspense } from "react";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { AdminClient } from "@/components/admin-client";

async function AdminContent() {
  await connection();
  const db = await readDb();
  return (
    <AdminClient
      schools={db.schools}
      initialReviews={db.reviews}
      initialVerifications={db.verifications}
      expenseCount={db.expenses.length}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading admin dashboard...</div>}>
      <AdminContent />
    </Suspense>
  );
}
