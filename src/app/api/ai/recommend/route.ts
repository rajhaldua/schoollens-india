import { NextRequest, NextResponse } from "next/server";
import { formatINR, readDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const query = String(body.query || "").trim();
  const budget = Number(body.budget || 150000);
  const preferredBoard = String(body.board || "Any");
  const weights = {
    budget: Number(body.weights?.budget ?? 30),
    teaching: Number(body.weights?.teaching ?? 25),
    attention: Number(body.weights?.attention ?? 15),
    commute: Number(body.weights?.commute ?? 15),
    pressure: Number(body.weights?.pressure ?? 10),
    facilities: Number(body.weights?.facilities ?? 5),
  };

  const db = await readDb();

  const scored = db.schools
    .map((school) => {
      const schoolReviews = db.reviews.filter(
        (r) => r.schoolId === school.id && r.moderationStatus === "approved"
      );
      const avgTeaching =
        schoolReviews.length > 0
          ? schoolReviews.reduce((acc, r) => acc + r.ratings.teaching, 0) / schoolReviews.length
          : school.overallRating;
      const avgAttention =
        schoolReviews.length > 0
          ? schoolReviews.reduce((acc, r) => acc + r.ratings.teacherAttention, 0) /
            schoolReviews.length
          : school.overallRating - 0.2;
      const avgPressureScore =
        schoolReviews.length > 0
          ? schoolReviews.reduce((acc, r) => acc + r.ratings.academicPressure, 0) /
            schoolReviews.length
          : 3.5;

      const budgetDiff = school.estimatedAnnualCost - budget;
      const budgetScore =
        budgetDiff <= 0 ? 100 : Math.max(20, 100 - (budgetDiff / budget) * 120);
      const teachingScore = (avgTeaching / 5) * 100;
      const attentionScore = (avgAttention / 5) * 100;
      const commuteScore = Math.max(30, 100 - school.distanceKm * 18);
      const pressureScore = (avgPressureScore / 5) * 100;
      const facilitiesScore = Math.min(100, school.facilities.length * 20);

      const boardBonus =
        preferredBoard !== "Any" && school.board === preferredBoard ? 6 : 0;

      const totalWeight =
        weights.budget +
        weights.teaching +
        weights.attention +
        weights.commute +
        weights.pressure +
        weights.facilities || 100;

      const matchScore = Math.min(
        98,
        Math.round(
          (budgetScore * weights.budget +
            teachingScore * weights.teaching +
            attentionScore * weights.attention +
            commuteScore * weights.commute +
            pressureScore * weights.pressure +
            facilitiesScore * weights.facilities) /
            totalWeight +
            boardBonus
        )
      );

      const missingNotes: string[] = [];
      if (school.confidenceLevel !== "high") {
        missingNotes.push("Partial parent-reported expense sample; some categories AI-estimated.");
      }
      if (schoolReviews.length < 3) {
        missingNotes.push(`Only ${school.reviewCount} pilot reviews available; verify on campus visit.`);
      }

      const reason = `${school.board} school ${school.distanceKm} km away. Estimated annual cost is ${formatINR(
        school.estimatedAnnualCost
      )} (${
        budgetDiff <= 0
          ? `${formatINR(Math.abs(budgetDiff))} under budget`
          : `${formatINR(budgetDiff)} above budget`
      }), with ${school.verifiedParentCount} verified parent contributors.`;

      return {
        school,
        matchScore,
        budgetDiff,
        avgTeaching: Number(avgTeaching.toFixed(1)),
        avgAttention: Number(avgAttention.toFixed(1)),
        avgPressure: Number(avgPressureScore.toFixed(1)),
        reason,
        missingNotes,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({
    query,
    budget,
    preferredBoard,
    provider: process.env.GEMINI_API_KEY ? "gemini+structured-sql" : "structured-matcher",
    recommendations: scored,
  });
}
