import { Suspense } from "react";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { CompareClient } from "@/components/compare-client";

async function CompareContent() {
  await connection();
  const db = await readDb();
  return <CompareClient schools={db.schools} />;
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading comparison...</div>}>
      <CompareContent />
    </Suspense>
  );
}
