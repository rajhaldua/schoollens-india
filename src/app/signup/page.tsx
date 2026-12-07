"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheckIcon, UserBadgeCheckIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SignupPage() {
  const router = useRouter();
  const [channel, setChannel] = useState<"phone" | "email">("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [signedInUser, setSignedInUser] = useState<{
    method: string;
    identifier: string;
  } | null>(null);

  // Onboarding preferences (Step 2 after signup)
  const [locality, setLocality] = useState("Andheri West");
  const [preferredBoard, setPreferredBoard] = useState("CBSE");
  const [targetGrade, setTargetGrade] = useState("Class 3");
  const [annualBudget, setAnnualBudget] = useState(150000);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setStatusMsg(null);
    const target = channel === "phone" ? phone : email;
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_otp", channel, target }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setStatusMsg(data.message);
      } else {
        setErrorMsg(data.error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const target = channel === "phone" ? phone : email;
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          channel,
          target,
          code: otpCode,
          preferences: {
            city: "Mumbai",
            locality,
            preferredBoard,
            targetGrade,
            annualBudget,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSignedInUser({
          method: data.user.method,
          identifier: data.user.identifier,
        });
        setStatusMsg("Parent account created! Redirecting to school discovery...");
        setTimeout(() => router.push("/explore"), 1200);
      } else {
        setErrorMsg(data.error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "google_signin",
          target: "parent.mumbai@gmail.com",
          preferences: {
            city: "Mumbai",
            locality,
            preferredBoard,
            targetGrade,
            annualBudget,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSignedInUser({
          method: data.user.method,
          identifier: data.user.identifier,
        });
        setStatusMsg("Signed in with Google (Pilot Mode).");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          Create your parent account
        </h1>
        <p className="text-sm text-muted-foreground">
          Save schools, maintain a private expense diary, and submit anonymous reviews. You can
          discover schools without verifying first.
        </p>
      </div>

      {signedInUser ? (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <UserBadgeCheckIcon className="size-5" aria-hidden="true" />
              <span>Signed in via {signedInUser.method}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Account: <strong>{signedInUser.identifier}</strong> · Preferences saved for{" "}
              {locality} ({preferredBoard}, {targetGrade}).
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/explore">
                <Button>Explore Schools</Button>
              </Link>
              <Link href="/diary">
                <Button variant="outline">Open Expense Diary</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Choose a sign-up method</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Google OAuth */}
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 justify-center gap-2.5 font-medium"
                onClick={handleGoogleSignIn}
                disabled={loading}
              >
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  G
                </span>
                <span>Continue with Google</span>
              </Button>
            </div>

            <div className="relative flex items-center justify-center text-xs text-muted-foreground">
              <span className="border-t border-border w-full" />
              <span className="bg-card px-3 shrink-0">or use One-Time Passcode (OTP)</span>
              <span className="border-t border-border w-full" />
            </div>

            {/* Phone OTP & Email OTP Tabs */}
            <Tabs
              value={channel}
              onValueChange={(v) => {
                setChannel(v as "phone" | "email");
                setOtpSent(false);
                setErrorMsg(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="phone">Phone (+91)</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
              </TabsList>

              <TabsContent value="phone" className="pt-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label htmlFor="signup-phone" className="block text-xs font-medium mb-1">
                        Indian Mobile Number *
                      </label>
                      <Input
                        id="signup-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        required
                        pattern="[0-9+\s-]{10,15}"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Sending code..." : "Send Verification Code"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label htmlFor="phone-otp" className="block text-xs font-medium mb-1">
                        6-Digit Verification Code *
                      </label>
                      <Input
                        id="phone-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        pattern="\d{6}"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Verifying..." : "Verify & Create Account"}
                    </Button>
                  </form>
                )}
              </TabsContent>

              <TabsContent value="email" className="pt-4">
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label htmlFor="signup-email" className="block text-xs font-medium mb-1">
                        Email Address *
                      </label>
                      <Input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="parent@example.com"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Sending Code..." : "Send Email OTP"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <label htmlFor="email-otp" className="block text-xs font-medium mb-1">
                        6-Digit Verification Code *
                      </label>
                      <Input
                        id="email-otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        required
                        pattern="\d{6}"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Verifying..." : "Verify & Create Account"}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>

            {statusMsg && (
              <div
                role="status"
                className="rounded-lg border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs text-foreground"
              >
                {statusMsg}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
              >
                {errorMsg}
              </div>
            )}

            {/* Basic Admission Preferences */}
            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Optional: Admission Preferences
                </span>
                <Badge variant="outline">No child info required</Badge>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pref-locality" className="block text-[11px] text-muted-foreground mb-1">
                    Locality
                  </label>
                  <Input
                    id="pref-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="pref-board" className="block text-[11px] text-muted-foreground mb-1">
                    Board
                  </label>
                  <select
                    id="pref-board"
                    value={preferredBoard}
                    onChange={(e) => setPreferredBoard(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  >
                    <option>CBSE</option>
                    <option>ICSE</option>
                    <option>IGCSE</option>
                    <option>State Board</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pref-grade" className="block text-[11px] text-muted-foreground mb-1">
                    Target Class
                  </label>
                  <Input
                    id="pref-grade"
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
              <ShieldCheckIcon className="size-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your contact details stay private. Public reviews never show parent names, child
                names, or class sections.
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
