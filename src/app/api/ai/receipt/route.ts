import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const filename = String(body.filename || "receipt.jpg");
  const rawText = String(body.rawText || "");
  const db = await readDb();

  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey && body.base64Data) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: "Extract Indian school bill details as strict JSON with keys: schoolName, amount (number), category (one of: Tuition fees, Admission & annual charges, Books & stationery, Uniforms, Transport, Meals, Activities & events, Sports & extracurricular, Miscellaneous), frequency (annual|quarterly|monthly|one_time|optional), expenseDate (YYYY-MM-DD), academicYear (e.g. 2025-26), description, confidence (0-1).",
                  },
                  {
                    inlineData: {
                      mimeType: body.mimeType || "image/jpeg",
                      data: body.base64Data,
                    },
                  },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (response.ok) {
        const json = await response.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return NextResponse.json({
            provider: "gemini-2.0-flash",
            requiresConfirmation: true,
            extracted: parsed,
          });
        }
      }
    } catch {
      // Fall through to deterministic local parser
    }
  }

  // Deterministic filename/text parser when GEMINI_API_KEY is not configured
  const lower = `${filename} ${rawText}`.toLowerCase();
  const matchedSchool =
    db.schools.find((s) =>
      lower.includes(s.name.split(" ")[0].toLowerCase())
    ) ?? db.schools[0];

  const amountMatch = lower.match(/(?:rs\.?|inr|₹)?\s*(\d{4,6})/);
  const amount = amountMatch ? Number(amountMatch[1]) : 23000;

  let category = "Tuition fees";
  if (lower.includes("bus") || lower.includes("transport")) category = "Transport";
  else if (lower.includes("book") || lower.includes("stationery")) category = "Books & stationery";
  else if (lower.includes("uniform")) category = "Uniforms";
  else if (lower.includes("picnic") || lower.includes("event") || lower.includes("annual"))
    category = "Activities & events";

  const frequency =
    lower.includes("month") ? "monthly" : lower.includes("quarter") || lower.includes("term") ? "quarterly" : "annual";

  return NextResponse.json({
    provider: "local-development-parser",
    requiresConfirmation: true,
    extracted: {
      schoolId: matchedSchool.id,
      schoolName: matchedSchool.name,
      amount,
      category,
      frequency,
      expenseDate: new Date().toISOString().slice(0, 10),
      academicYear: "2025-26",
      description: `Extracted from ${filename} (${category})`,
      confidence: 0.84,
    },
  });
}
