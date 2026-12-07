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
import type { FeeLineItem, Review, School } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useCompare } from "@/components/compare-context";
import {
  BusIcon,
  MapPinIcon,
  ShieldCheckIcon,
  StarSolidIcon,
  UserBadgeCheckIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";

interface Props {
  school: School;
  initialReviews: Review[];
  initialSaved: boolean;
}

const SOURCE_BADGE: Record<FeeLineItem["sourceType"], { label: string; variant: "default" | "secondary" | "outline" }> = {
  official: { label: "Official Fee", variant: "default" },
  parent_reported: { label: "Parent Reported", variant: "secondary" },
  ai_estimated: { label: "AI Estimated", variant: "outline" },
};

export function SchoolProfileClient({ school, initialReviews, initialSaved }: Props) {
  const { selectedIds, toggleCompare } = useCompare();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [isSaved, setIsSaved] = useState(initialSaved);

  const [includeTransport, setIncludeTransport] = useState(true);
  const [includeActivities, setIncludeActivities] = useState(true);

  // Review submission state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [gradeBand, setGradeBand] = useState("Primary (Class 1–5)");
  const [relationship, setRelationship] = useState<"current_parent" | "former_parent" | "alumni">("current_parent");
  const [teachingRating, setTeachingRating] = useState(4);
  const [attentionRating, setAttentionRating] = useState(4);
  const [pressureRating, setPressureRating] = useState(4);
  const [valueRating, setValueRating] = useState(4);
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [unexpectedNote, setUnexpectedNote] = useState("");
  const [reviewStatusMsg, setReviewStatusMsg] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const gradeKeys = Object.keys(school.feesByGrade);
  const activeGrade = gradeKeys[0] || "Class 3";
  const feeItems = school.feesByGrade[activeGrade] || [];

  const calculatedTotal = useMemo(() => {
    return feeItems.reduce((sum, item) => {
      if (!includeTransport && item.category === "Transport") return sum;
      if (!includeActivities && item.category === "Activities & events") return sum;
      return sum + item.amount;
    }, 0);
  }, [feeItems, includeTransport, includeActivities]);

  const isCompared = selectedIds.includes(school.id);

  const handleToggleSave = async () => {
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId: school.id }),
    });
    if (res.ok) {
      setIsSaved((v) => !v);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, action: "helpful" }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
      );
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    setReviewStatusMsg(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: school.id,
          gradeBand,
          relationship,
          ratings: {
            teaching: teachingRating,
            teacherAttention: attentionRating,
            academicPressure: pressureRating,
            valueForMoney: valueRating,
          },
          pros,
          cons,
          unexpectedExpensesNote: unexpectedNote,
          wouldRecommend: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviewStatusMsg(data.message);
        setPros("");
        setCons("");
        setUnexpectedNote("");
        setShowReviewForm(false);
      } else {
        setReviewStatusMsg(data.error || "Could not submit review.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Explore
        </Link>{" "}
        / <span className="text-foreground">{school.name}</span>
      </div>

      {/* School Header */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{school.board}</Badge>
              <Badge variant="outline">{school.classesOffered}</Badge>
              <Badge variant="outline">{school.medium} Medium</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {school.name}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon className="size-4 shrink-0" aria-hidden="true" />
              <span>{school.address}</span>
            </p>
            <p className="text-sm text-muted-foreground max-w-2xl">{school.description}</p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-1.5 text-base font-semibold text-primary">
                <StarSolidIcon className="size-4" aria-hidden="true" />
                <span>{school.overallRating.toFixed(1)} / 5</span>
              </div>
              <div className="text-xs text-muted-foreground">
                <div className="font-medium text-foreground">
                  {school.verifiedParentCount} verified parents
                </div>
                <div>{school.dataFreshness}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={isCompared ? "default" : "outline"}
                onClick={() => toggleCompare(school.id)}
              >
                {isCompared ? "Selected for Compare" : "+ Add to Compare"}
              </Button>
              <Button type="button" variant="secondary" onClick={handleToggleSave}>
                {isSaved ? "Saved" : "Save School"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Tabs defaultValue="cost" className="space-y-4">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="cost">Actual Cost</TabsTrigger>
              <TabsTrigger value="reviews">Parent Reviews ({reviews.length})</TabsTrigger>
              <TabsTrigger value="transport">Transport</TabsTrigger>
              <TabsTrigger value="admission">Facilities &amp; Admission</TabsTrigger>
            </TabsList>

            {/* Tab 1: Actual Cost Calculator & History */}
            <TabsContent value="cost" className="space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg">
                        Actual Annual Expense Calculator ({activeGrade})
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        Official tuition, parent-reported bills, and AI estimates are tagged separately.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeTransport}
                          onChange={(e) => setIncludeTransport(e.target.checked)}
                          className="size-4 accent-primary"
                        />
                        <span>Include Transport</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeActivities}
                          onChange={(e) => setIncludeActivities(e.target.checked)}
                          className="size-4 accent-primary"
                        />
                        <span>Include Activities</span>
                      </label>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="divide-y divide-border rounded-xl border border-border">
                    {feeItems.map((item) => {
                      const excluded =
                        (!includeTransport && item.category === "Transport") ||
                        (!includeActivities && item.category === "Activities & events");
                      const badge = SOURCE_BADGE[item.sourceType];
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm ${
                            excluded ? "opacity-45 line-through" : ""
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="font-medium text-foreground">{item.category}</div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <Badge variant={badge.variant} className="text-[11px]">
                                {badge.label}
                              </Badge>
                              {item.sampleSize && <span>n = {item.sampleSize} parents</span>}
                              <span>Confidence: {item.confidence}</span>
                            </div>
                          </div>
                          <div className="text-right font-semibold text-foreground">
                            {formatINR(item.amount)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary/10 px-4 py-3.5">
                    <div>
                      <div className="text-xs font-medium text-primary">
                        Calculated Annual Total ({activeGrade})
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Monthly equivalent: {formatINR(Math.round(calculatedTotal / 12))}/month
                      </div>
                    </div>
                    <div className="text-2xl font-semibold text-foreground">
                      {formatINR(calculatedTotal)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">3-Year Cost History (Official vs. Actual)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={school.costHistory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="academicYear" fontSize={12} />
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
                          dataKey="actualParentTotal"
                          name="Actual Parent Total"
                          fill="var(--chart-1)"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 2: Parent Reviews */}
            <TabsContent value="reviews" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Anonymous Verified Parent Reviews</h2>
                  <p className="text-xs text-muted-foreground">
                    Parent and child identities are never published.
                  </p>
                </div>
                <Button type="button" onClick={() => setShowReviewForm((v) => !v)}>
                  {showReviewForm ? "Close Form" : "Write Anonymous Review"}
                </Button>
              </div>

              {reviewStatusMsg && (
                <div
                  role="status"
                  className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground"
                >
                  {reviewStatusMsg}
                </div>
              )}

              {showReviewForm && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Submit Anonymous Parent Review</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Do not include child names, class sections, or individual teacher names. Reviews
                      enter moderation before publication.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rev-grade" className="block text-xs font-medium mb-1">
                            Grade Band
                          </label>
                          <select
                            id="rev-grade"
                            value={gradeBand}
                            onChange={(e) => setGradeBand(e.target.value)}
                            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                          >
                            <option>Pre-Primary (Nursery–KG)</option>
                            <option>Primary (Class 1–5)</option>
                            <option>Middle (Class 6–8)</option>
                            <option>Secondary (Class 9–12)</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="rev-rel" className="block text-xs font-medium mb-1">
                            Relationship
                          </label>
                          <select
                            id="rev-rel"
                            value={relationship}
                            onChange={(e) =>
                              setRelationship(
                                e.target.value as "current_parent" | "former_parent" | "alumni"
                              )
                            }
                            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                          >
                            <option value="current_parent">Current Parent</option>
                            <option value="former_parent">Former Parent</option>
                            <option value="alumni">Alumni</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          { label: "Teaching (1–5)", val: teachingRating, set: setTeachingRating },
                          { label: "Attention (1–5)", val: attentionRating, set: setAttentionRating },
                          { label: "Pressure (1–5)", val: pressureRating, set: setPressureRating },
                          { label: "Value (1–5)", val: valueRating, set: setValueRating },
                        ].map((field) => (
                          <div key={field.label}>
                            <label className="block text-xs font-medium mb-1">{field.label}</label>
                            <Input
                              type="number"
                              min={1}
                              max={5}
                              value={field.val}
                              onChange={(e) => field.set(Number(e.target.value))}
                            />
                          </div>
                        ))}
                      </div>

                      <div>
                        <label htmlFor="rev-pros" className="block text-xs font-medium mb-1">
                          What do you like about the school? *
                        </label>
                        <textarea
                          id="rev-pros"
                          required
                          rows={2}
                          value={pros}
                          onChange={(e) => setPros(e.target.value)}
                          placeholder="Teaching support, communication, safety..."
                          className="w-full rounded-lg border border-input bg-background p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="rev-cons" className="block text-xs font-medium mb-1">
                          What needs improvement? *
                        </label>
                        <textarea
                          id="rev-cons"
                          required
                          rows={2}
                          value={cons}
                          onChange={(e) => setCons(e.target.value)}
                          placeholder="Homework load, transport, admin..."
                          className="w-full rounded-lg border border-input bg-background p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="rev-extra" className="block text-xs font-medium mb-1">
                          Were there unexpected expenses? (Optional)
                        </label>
                        <Input
                          id="rev-extra"
                          value={unexpectedNote}
                          onChange={(e) => setUnexpectedNote(e.target.value)}
                          placeholder="e.g. ₹6,500 annual day & excursion bundle"
                        />
                      </div>

                      <Button type="submit" disabled={submittingReview}>
                        {submittingReview ? "Submitting..." : "Submit for Moderation"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              {reviews.map((rev) => (
                <Card key={rev.id}>
                  <CardContent className="pt-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {rev.verifiedParent && (
                          <Badge variant="default" className="gap-1">
                            <UserBadgeCheckIcon className="size-3.5" aria-hidden="true" />
                            <span>Verified Parent</span>
                          </Badge>
                        )}
                        <Badge variant="outline">{rev.gradeBand}</Badge>
                        <span className="text-xs text-muted-foreground">{rev.academicYear}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{rev.createdAt}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-lg bg-muted/40 p-2.5 text-xs">
                      <div>Teaching: <strong>{rev.ratings.teaching}/5</strong></div>
                      <div>Attention: <strong>{rev.ratings.teacherAttention}/5</strong></div>
                      <div>Pressure: <strong>{rev.ratings.academicPressure}/5</strong></div>
                      <div>Value: <strong>{rev.ratings.valueForMoney}/5</strong></div>
                    </div>

                    <div className="space-y-1.5 text-sm">
                      <p>
                        <strong className="text-foreground">Strengths: </strong>
                        <span className="text-muted-foreground">{rev.pros}</span>
                      </p>
                      <p>
                        <strong className="text-foreground">Concerns: </strong>
                        <span className="text-muted-foreground">{rev.cons}</span>
                      </p>
                      {rev.unexpectedExpensesNote && (
                        <p className="rounded-lg bg-warning/15 px-3 py-2 text-xs text-foreground">
                          <strong>Unexpected cost note: </strong>
                          {rev.unexpectedExpensesNote}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleHelpful(rev.id)}
                      >
                        Helpful ({rev.helpfulCount})
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        {rev.wouldRecommend ? "Recommends school" : "Mixed recommendation"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Tab 3: Transport */}
            <TabsContent value="transport" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BusIcon className="size-5 text-primary" aria-hidden="true" />
                    <span>Parent-Reported Transport Routes &amp; Commute</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {school.transportRoutes.map((route) => (
                    <div
                      key={route.routeName}
                      className="rounded-xl border border-border p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="font-medium text-foreground">{route.routeName}</div>
                        <div className="text-xs text-muted-foreground">
                          Areas: {route.pickupAreas.join(", ")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Reported by {route.reportedByCount} parents · Avg commute{" "}
                          {route.avgCommuteMins} mins
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="text-base font-semibold text-foreground">
                          {formatINR(route.annualFee)}/yr
                        </div>
                        <div className="text-xs text-muted-foreground">
                          ~{formatINR(Math.round(route.annualFee / 12))}/mo
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tab 4: Facilities & Admission */}
            <TabsContent value="admission" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Campus Facilities</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {school.facilities.map((fac) => (
                    <Badge key={fac} variant="secondary" className="px-3 py-1">
                      {fac}
                    </Badge>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Admissions Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <strong className="text-foreground">Eligibility: </strong>
                    <span className="text-muted-foreground">{school.admissionInfo.eligibility}</span>
                  </div>
                  <div>
                    <strong className="text-foreground">Typical Window: </strong>
                    <span className="text-muted-foreground">{school.admissionInfo.window}</span>
                  </div>
                  <div>
                    <strong className="text-foreground">Process: </strong>
                    <span className="text-muted-foreground">{school.admissionInfo.process}</span>
                  </div>
                  <div>
                    <strong className="text-foreground">Documents: </strong>
                    <span className="text-muted-foreground">
                      {school.admissionInfo.documentsRequired.join(", ")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <Card className="lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle className="text-base">Cost &amp; Trust Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs text-muted-foreground">Estimated Annual Cost</div>
                <div className="text-2xl font-semibold text-foreground">
                  {formatINR(school.estimatedAnnualCost)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Official tuition: {formatINR(school.officialTuitionCost)}
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Data Confidence</span>
                  <span className="font-medium capitalize">{school.confidenceLevel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Verified Parents</span>
                  <span className="font-medium">{school.verifiedParentCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Freshness</span>
                  <span className="font-medium">{school.dataFreshness}</span>
                </div>
              </div>

              <div className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground flex items-start gap-2">
                <ShieldCheckIcon className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Verification proves school association, not individual claims. Official and
                  parent-reported figures are never mixed silently.
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <Link href="/compare" className="w-full">
                  <Button className="w-full">Compare With Other Schools</Button>
                </Link>
                <Link href="/diary" className="w-full">
                  <Button variant="outline" className="w-full">
                    Log Expense in Private Diary
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
