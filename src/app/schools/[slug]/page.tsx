import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { SchoolProfileClient } from "@/components/school-profile-client";

async function SchoolProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const db = await readDb();
  const school = db.schools.find((s) => s.slug === slug || s.id === slug);

  if (!school) {
    notFound();
  }

  const approvedReviews = db.reviews.filter(
    (r) => r.schoolId === school.id && r.moderationStatus === "approved"
  );

  return (
    <SchoolProfileClient
      school={school}
      initialReviews={approvedReviews}
      initialSaved={db.savedSchoolIds.includes(school.id)}
    />
  );
}

export default function SchoolProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading school profile...</div>}>
      <SchoolProfileContent params={params} />
    </Suspense>
  );
}
