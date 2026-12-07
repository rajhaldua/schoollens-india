import { Suspense } from "react";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { SchoolDiscovery } from "@/components/school-discovery";

async function ExploreContent() {
  await connection();
  const db = await readDb();
  return (
    <SchoolDiscovery
      initialSchools={db.schools}
      initialSavedIds={db.savedSchoolIds}
    />
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading schools...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
