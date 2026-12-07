"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { BoardType, School } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCompare } from "@/components/compare-context";
import {
  SearchIcon,
  StarSolidIcon,
  ShieldCheckIcon,
  MapPinIcon,
  FilterIcon,
  BrainResearchIcon,
} from "@/components/icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  initialSchools: School[];
  initialSavedIds: string[];
}

const BOARDS: Array<"all" | BoardType> = ["all", "CBSE", "ICSE", "IGCSE", "State Board"];

export function SchoolDiscovery({ initialSchools, initialSavedIds }: Props) {
  const { selectedIds, toggleCompare } = useCompare();
  const [schools] = useState<School[]>(initialSchools);
  const [savedIds, setSavedIds] = useState<string[]>(initialSavedIds);

  const [query, setQuery] = useState("");
  const [board, setBoard] = useState<"all" | BoardType>("all");
  const [maxBudget, setMaxBudget] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"rating" | "cost_asc" | "cost_desc">("rating");

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schools
      .filter((s) => {
        if (
          q &&
          !s.name.toLowerCase().includes(q) &&
          !s.locality.toLowerCase().includes(q) &&
          !s.board.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (board !== "all" && s.board !== board) return false;
        if (maxBudget > 0 && s.estimatedAnnualCost > maxBudget) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "cost_asc") return a.estimatedAnnualCost - b.estimatedAnnualCost;
        if (sortBy === "cost_desc") return b.estimatedAnnualCost - a.estimatedAnnualCost;
        return b.overallRating - a.overallRating;
      });
  }, [schools, query, board, maxBudget, sortBy]);

  const handleToggleSave = async (schoolId: string) => {
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId }),
    });
    if (res.ok) {
      const data = await res.json();
      setSavedIds(data.savedSchoolIds);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero & Search */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
            Find the right school for your child.
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Compare actual annual expenses, verified anonymous parent reviews, and teacher attention
            across 5 pilot schools in Andheri West, Mumbai.
          </p>
        </div>

        <search className="mt-6">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <div className="relative sm:col-span-5">
              <label htmlFor="school-search" className="sr-only">
                Search by school name, locality, or board
              </label>
              <SearchIcon
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="school-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search school, locality, or board..."
                className="pl-9"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="board-filter" className="sr-only">
                Board
              </label>
              <select
                id="board-filter"
                value={board}
                onChange={(e) => setBoard(e.target.value as "all" | BoardType)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              >
                {BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b === "all" ? "All Boards" : b}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="budget-filter" className="sr-only">
                Annual budget
              </label>
              <select
                id="budget-filter"
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value={0}>Any Budget</option>
                <option value={100000}>Under ₹1.0L</option>
                <option value={150000}>Under ₹1.5L</option>
                <option value={200000}>Under ₹2.0L</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sort-filter" className="sr-only">
                Sort schools
              </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "rating" | "cost_asc" | "cost_desc")
                }
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="rating">Top Rated</option>
                <option value="cost_asc">Lowest Cost</option>
                <option value="cost_desc">Highest Cost</option>
              </select>
            </div>
          </form>
        </search>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="size-4 text-primary" aria-hidden="true" />
              Official tuition &amp; parent-reported expenses shown separately
            </span>
            <Badge variant="outline">Development Pilot Seed Data</Badge>
          </div>
          <Link
            href="/ai-matcher"
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <BrainResearchIcon className="size-4" aria-hidden="true" />
            <span>Ask AI School Matcher</span>
          </Link>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FilterIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-foreground">
            Andheri West Schools ({filteredSchools.length})
          </h2>
        </div>
        <Link href="/compare" className="text-sm font-medium text-primary hover:underline">
          Compare selected ({selectedIds.length}/3) →
        </Link>
      </div>

      {/* School Cards Grid */}
      {filteredSchools.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-base font-medium text-foreground">
              No schools match your current filters.
            </p>
            <p className="text-sm text-muted-foreground">
              Try increasing your annual budget limit or switching to All Boards.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setBoard("all");
                setMaxBudget(0);
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredSchools.map((school) => {
            const isCompared = selectedIds.includes(school.id);
            const isSaved = savedIds.includes(school.id);
            return (
              <Card
                key={school.id}
                className="flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <CardHeader className="space-y-3 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{school.board}</Badge>
                        <Badge variant="outline">{school.classesOffered}</Badge>
                      </div>
                      <CardTitle className="text-lg leading-snug pt-1">
                        <Link
                          href={`/schools/${school.slug}`}
                          className="hover:text-primary transition-colors"
                        >
                          {school.name}
                        </Link>
                      </CardTitle>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {school.locality}, {school.city} · {school.distanceKm} km
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <div className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-semibold text-primary">
                        <StarSolidIcon className="size-3.5" aria-hidden="true" />
                        <span>{school.overallRating.toFixed(1)}</span>
                      </div>
                      <span className="mt-1 text-[11px] text-muted-foreground">
                        {school.verifiedParentCount} verified parents
                      </span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Financial Transparency Split */}
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3.5">
                    <div>
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Est. Actual Annual Cost
                      </p>
                      <p className="text-lg font-semibold text-foreground">
                        {formatINR(school.estimatedAnnualCost)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        ~{formatINR(Math.round(school.estimatedAnnualCost / 12))}/mo
                      </p>
                    </div>
                    <div className="border-l border-border pl-3">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        Official Tuition Only
                      </p>
                      <p className="text-base font-medium text-foreground">
                        {formatINR(school.officialTuitionCost)}
                      </p>
                      <p className="text-[11px] text-primary">
                        +{formatINR(school.estimatedAnnualCost - school.officialTuitionCost)} extras
                      </p>
                    </div>
                  </div>

                  {/* Strengths & Concerns */}
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-foreground">Strengths: </span>
                      <span className="text-muted-foreground">
                        {school.keyStrengths.slice(0, 2).join(" · ")}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-foreground">Watch-outs: </span>
                      <span className="text-muted-foreground">{school.keyConcerns[0]}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant={isCompared ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleCompare(school.id)}
                      >
                        {isCompared ? "In Compare" : "+ Compare"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleSave(school.id)}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </Button>
                    </div>
                    <Link href={`/schools/${school.slug}`}>
                      <Button variant="secondary" size="sm">
                        View Full Profile →
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
