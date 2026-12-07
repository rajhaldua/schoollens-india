import { Suspense } from "react";
import { connection } from "next/server";
import { readDb } from "@/lib/db";
import { LandingPage } from "@/components/landing-page";

async function LandingContent() {
  await connection();
  const db = await readDb();
  const approvedReviews = db.reviews.filter((r) => r.moderationStatus === "approved");
  return (
    <LandingPage
      featuredSchools={db.schools}
      featuredReviews={approvedReviews}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading SchoolLens...</div>}>
      <LandingContent />
    </Suspense>
  );
}
