import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = await readDb();
  const { searchParams } = req.nextUrl;

  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const board = searchParams.get("board") ?? "all";
  const locality = searchParams.get("locality") ?? "all";
  const maxBudget = Number(searchParams.get("maxBudget") ?? "0");
  const minRating = Number(searchParams.get("minRating") ?? "0");
  const schoolType = searchParams.get("schoolType") ?? "all";

  const filtered = db.schools.filter((school) => {
    if (
      q &&
      !school.name.toLowerCase().includes(q) &&
      !school.locality.toLowerCase().includes(q) &&
      !school.board.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (board !== "all" && school.board !== board) return false;
    if (locality !== "all" && school.locality !== locality) return false;
    if (schoolType !== "all" && school.schoolType !== schoolType) return false;
    if (maxBudget > 0 && school.estimatedAnnualCost > maxBudget) return false;
    if (minRating > 0 && school.overallRating < minRating) return false;
    return true;
  });

  return NextResponse.json({
    schools: filtered,
    savedSchoolIds: db.savedSchoolIds,
    total: filtered.length,
  });
}
