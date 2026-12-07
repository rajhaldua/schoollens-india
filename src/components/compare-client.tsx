"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { School } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCompare } from "@/components/compare-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CompareClient({ schools }: { schools: School[] }) {
  const { selectedIds, toggleCompare } = useCompare();
  const [copied, setCopied] = useState(false);

  const comparedSchools = useMemo(() => {
    const matched = schools.filter((s) => selectedIds.includes(s.id));
    return matched.length > 0 ? matched : schools.slice(0, 2);
  }, [schools, selectedIds]);

  const chartData = comparedSchools.map((s) => ({
    name: s.name.replace(" (Pilot Seed)", ""),
    officialTuition: s.officialTuitionCost,
    actualAnnual: s.estimatedAnnualCost,
  }));

  const handleShare = async () => {
    const url = `${window.location.origin}/compare?ids=${comparedSchools
      .map((s) => s.id)
      .join(",")}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Compare Schools Side-by-Side
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Select up to 3 schools to compare actual annual expenses, ratings, and data confidence.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={handleShare}>
          {copied ? "Link Copied for WhatsApp!" : "Copy Shareable Link"}
        </Button>
      </div>

      {/* School Selector Strip */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Choose Schools (up to 3)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {schools.map((school) => {
            const active = comparedSchools.some((c) => c.id === school.id);
            return (
              <Button
                key={school.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => toggleCompare(school.id)}
              >
                {school.name.replace(" (Pilot Seed)", "")} ({school.board})
              </Button>
            );
          })}
        </CardContent>
      </Card>

      {/* Responsive Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Annual Cost &amp; Quality Matrix (Class 3 Pilot)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            tabIndex={0}
            role="region"
            aria-label="School comparison table"
            className="sl-table-wrapper sl-responsive-table"
          >
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="py-3 pr-4 font-medium">Metric</th>
                  {comparedSchools.map((s) => (
                    <th key={s.id} className="py-3 px-4 font-semibold text-foreground">
                      <Link href={`/schools/${s.slug}`} className="hover:text-primary">
                        {s.name.replace(" (Pilot Seed)", "")}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">Board</th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4"
                    >
                      <Badge variant="secondary">{s.board}</Badge>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Est. Actual Annual Cost
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4 font-semibold text-foreground"
                    >
                      {formatINR(s.estimatedAnnualCost)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Official Tuition Only
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4 text-muted-foreground"
                    >
                      {formatINR(s.officialTuitionCost)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Monthly Equivalent
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4"
                    >
                      {formatINR(Math.round(s.estimatedAnnualCost / 12))}/mo
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Overall Rating
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4 font-semibold text-primary"
                    >
                      {s.overallRating.toFixed(1)} / 5
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Verified Parents
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4"
                    >
                      {s.verifiedParentCount} parents
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="py-3 pr-4 text-left font-medium text-muted-foreground">
                    Distance &amp; Confidence
                  </th>
                  {comparedSchools.map((s) => (
                    <td
                      key={s.id}
                      data-label={s.name.replace(" (Pilot Seed)", "")}
                      className="py-3 px-4 text-xs text-muted-foreground"
                    >
                      {s.distanceKm} km · <span className="capitalize">{s.confidenceLevel}</span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Chart Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Official Tuition vs. Actual Annual Cost</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val: number) => formatINR(val)} />
                <Legend />
                <Bar
                  dataKey="officialTuition"
                  name="Official Tuition"
                  fill="var(--chart-3)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="actualAnnual"
                  name="Actual Annual Cost"
                  fill="var(--chart-1)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
