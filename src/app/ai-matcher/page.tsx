"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { School } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { BrainResearchIcon, ShieldCheckIcon, StarSolidIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Recommendation {
  school: School;
  matchScore: number;
  budgetDiff: number;
  avgTeaching: number;
  avgAttention: number;
  avgPressure: number;
  reason: string;
  missingNotes: string[];
}

export default function AiMatcherPage() {
  const [query, setQuery] = useState(
    "I live in Andheri West, Mumbai. Looking for a CBSE school for Class 3 within ₹1.5L/year with supportive teachers and reasonable commute."
  );
  const [board, setBoard] = useState("CBSE");
  const [budget, setBudget] = useState(150000);
  const [weights, setWeights] = useState({
    budget: 30,
    teaching: 25,
    attention: 15,
    commute: 15,
    pressure: 10,
    facilities: 5,
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [provider, setProvider] = useState<string>("");

  const handleRunMatcher = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/ai/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, board, budget, weights }),
      });
      const data = await res.json();
      if (res.ok) {
        setResults(data.recommendations);
        setProvider(data.provider);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          AI School Matcher
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ranked against verified parent ratings and actual annual cost data—never invented
          estimates.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BrainResearchIcon className="size-5 text-primary" aria-hidden="true" />
            <span>Describe Your Family&apos;s Requirements</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRunMatcher} className="space-y-4">
            <div>
              <label htmlFor="ai-prompt" className="block text-xs font-medium mb-1">
                Requirements
              </label>
              <textarea
                id="ai-prompt"
                rows={3}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-lg border border-input bg-background p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ai-board" className="block text-xs font-medium mb-1">
                  Preferred Board
                </label>
                <select
                  id="ai-board"
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="Any">Any Board</option>
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="IGCSE">IGCSE</option>
                  <option value="State Board">State Board</option>
                </select>
              </div>
              <div>
                <label htmlFor="ai-budget" className="block text-xs font-medium mb-1">
                  Annual Budget (INR)
                </label>
                <Input
                  id="ai-budget"
                  type="number"
                  step={10000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="text-xs font-medium text-foreground">
                Customize Priority Weights (Product Defaults)
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs">
                {(
                  [
                    ["budget", "Budget Fit"],
                    ["teaching", "Teaching Quality"],
                    ["attention", "Teacher Attention"],
                    ["commute", "Commute"],
                    ["pressure", "Low Pressure"],
                    ["facilities", "Facilities"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <div className="flex justify-between mb-1">
                      <span>{label}</span>
                      <span className="font-medium">{weights[key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      value={weights[key]}
                      onChange={(e) =>
                        setWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                      className="w-full accent-primary"
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Analyzing Schools..." : "Find Best Matching Schools"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {results && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Ranked Recommendations</h2>
            <Badge variant="outline">Engine: {provider}</Badge>
          </div>

          {results.map((item, idx) => (
            <Card key={item.school.id}>
              <CardContent className="pt-5 space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={idx === 0 ? "default" : "secondary"}>
                        #{idx + 1} · {item.matchScore}% Match
                      </Badge>
                      <Badge variant="outline">{item.school.board}</Badge>
                      <Badge variant="outline">
                        Confidence: {item.school.confidenceLevel}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold mt-2">
                      <Link href={`/schools/${item.school.slug}`} className="hover:text-primary">
                        {item.school.name}
                      </Link>
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-lg font-semibold">
                      {formatINR(item.school.estimatedAnnualCost)}/yr
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        item.budgetDiff <= 0 ? "text-primary" : "text-destructive"
                      }`}
                    >
                      {item.budgetDiff <= 0
                        ? `${formatINR(Math.abs(item.budgetDiff))} under budget`
                        : `${formatINR(item.budgetDiff)} over budget`}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">{item.reason}</p>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-lg bg-muted/40 p-3 text-xs">
                  <div className="flex items-center gap-1">
                    <StarSolidIcon className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Teaching: <strong>{item.avgTeaching}/5</strong></span>
                  </div>
                  <div>Attention: <strong>{item.avgAttention}/5</strong></div>
                  <div>Pressure Score: <strong>{item.avgPressure}/5</strong></div>
                  <div>Verified Parents: <strong>{item.school.verifiedParentCount}</strong></div>
                </div>

                {item.missingNotes.length > 0 && (
                  <div className="flex items-start gap-2 rounded-lg bg-warning/15 px-3 py-2 text-xs text-foreground">
                    <ShieldCheckIcon className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item.missingNotes.join(" ")}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
