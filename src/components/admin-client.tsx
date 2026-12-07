"use client";

import React, { useState } from "react";
import type { ParentVerificationRecord, Review, School } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  schools: School[];
  initialReviews: Review[];
  initialVerifications: ParentVerificationRecord[];
  expenseCount: number;
}

export function AdminClient({
  schools,
  initialReviews,
  initialVerifications,
  expenseCount,
}: Props) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [verifications, setVerifications] =
    useState<ParentVerificationRecord[]>(initialVerifications);

  const handleModerateReview = async (
    reviewId: string,
    moderationStatus: "approved" | "rejected" | "flagged"
  ) => {
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, action: "moderate", moderationStatus }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, moderationStatus } : r))
      );
    }
  };

  const handleModerateVerification = async (
    id: string,
    status: "verified" | "rejected"
  ) => {
    const res = await fetch("/api/verifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setVerifications((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status } : v))
      );
    }
  };

  const approvedCount = reviews.filter((r) => r.moderationStatus === "approved").length;
  const pendingVerCount = verifications.filter((v) => v.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          Admin Moderation &amp; Data Quality
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify parent school associations, moderate anonymous reviews, and monitor pilot targets.
        </p>
      </div>

      {/* Pilot Launch Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs text-muted-foreground">Schools Onboarded</div>
            <div className="text-2xl font-semibold mt-1">{schools.length} / 5</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs text-muted-foreground">Approved Reviews</div>
            <div className="text-2xl font-semibold mt-1">{approvedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs text-muted-foreground">Pending Verifications</div>
            <div className="text-2xl font-semibold mt-1">{pendingVerCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <div className="text-xs text-muted-foreground">Expense Records</div>
            <div className="text-2xl font-semibold mt-1">{expenseCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Parent Verification Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {verifications.map((ver) => (
            <div
              key={ver.id}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border p-4 text-sm"
            >
              <div>
                <div className="font-medium text-foreground">{ver.schoolName}</div>
                <div className="text-xs text-muted-foreground">
                  {ver.verificationMethod} · {ver.evidenceFilename} · Submitted {ver.submittedAt}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    ver.status === "verified"
                      ? "default"
                      : ver.status === "rejected"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {ver.status}
                </Badge>
                {ver.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleModerateVerification(ver.id, "verified")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleModerateVerification(ver.id, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Review Moderation Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Review Moderation Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-border p-4 space-y-2.5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{rev.schoolName || rev.schoolId}</span>
                  <Badge variant="outline">{rev.gradeBand}</Badge>
                </div>
                <Badge
                  variant={
                    rev.moderationStatus === "approved"
                      ? "default"
                      : rev.moderationStatus === "rejected"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {rev.moderationStatus}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                <strong>Strengths:</strong> {rev.pros}
              </p>
              <p className="text-xs text-muted-foreground">
                <strong>Concerns:</strong> {rev.cons}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  size="sm"
                  variant={rev.moderationStatus === "approved" ? "secondary" : "default"}
                  onClick={() => handleModerateReview(rev.id, "approved")}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleModerateReview(rev.id, "flagged")}
                >
                  Flag
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleModerateReview(rev.id, "rejected")}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
