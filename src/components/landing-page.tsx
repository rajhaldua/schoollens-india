"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Review, School } from "@/lib/types";
import { formatINR } from "@/lib/format";
import {
  MapPinIcon,
  ShieldCheckIcon,
  StarSolidIcon,
  ThreeStarsIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Props {
  featuredSchools: School[];
  featuredReviews: Review[];
}

export function LandingPage({ featuredSchools }: Props) {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="space-y-20 sm:space-y-28">
      {/* 1. Split-Screen Hero (Text Left, Visual Right) */}
      <section className="animate-material-in grid grid-cols-1 items-center gap-10 pt-4 md:grid-cols-12 md:gap-12">
        <div className="space-y-6 md:col-span-6">
          <h1
            className="font-bold tracking-tight text-[#3C4043] leading-[1.08]"
            style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.75rem)" }}
          >
            Know the real cost of a school before admission.
          </h1>
          <p className="max-w-[72ch] text-base leading-[1.6] text-[#5F6368]">
            Compare actual annual expenses, verified anonymous parent reviews, and teacher
            attention across Andheri West, Mumbai—powered by structured parent evidence and
            receipt AI.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/explore">
              <Button
                size="lg"
                className="h-12 rounded-[8px] bg-[#4285F4] px-6 font-semibold text-white transition-all duration-200 hover:bg-[#3574E2] hover:shadow-md active:translate-y-[1px]"
              >
                Explore Schools →
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                variant="outline"
                size="lg"
                className="h-12 rounded-[8px] border-[1.5px] border-[#DADCE0] bg-white px-6 font-medium text-[#4285F4] transition-colors duration-200 hover:bg-[#4285F4]/8"
              >
                Create Parent Account
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#5F6368]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="size-4 text-[#34A853]" aria-hidden="true" />
              Official &amp; parent-reported fees separated
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ThreeStarsIcon className="size-4 text-[#4285F4]" aria-hidden="true" />
              Receipt AI &amp; School Matcher
            </span>
          </div>
        </div>

        <div className="md:col-span-6">
          <div
            className="overflow-hidden rounded-[16px] border border-[#E8EAED] bg-white"
            style={{ boxShadow: "var(--shadow-s)" }}
          >
            <Image
              src="/images/hero-parent-v2.jpg"
              alt="Indian parents reviewing school admission plans together on a laptop at a bright table"
              width={1200}
              height={900}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Zig-Zag Alternating Feature Rows (No 3-Equal-Columns) */}
      <section className="space-y-16 sm:space-y-24">
        {/* Row 1: Text Left, Image Right */}
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
          <div className="space-y-4 md:col-span-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#3C4043]">
              Full-year cost transparency, not just brochure tuition
            </h2>
            <p className="max-w-[72ch] text-base leading-[1.6] text-[#5F6368]">
              Published tuition rarely includes books, uniforms, bus transport, or annual event
              bundles. SchoolLens separates official fees from verified parent-reported bills and
              shows confidence levels for every figure.
            </p>
            <div className="pt-1">
              <Link href="/compare">
                <Button
                  variant="outline"
                  className="rounded-[8px] border-[1.5px] border-[#DADCE0] text-[#4285F4] hover:bg-[#4285F4]/8"
                >
                  Compare 3 Schools Side-by-Side →
                </Button>
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div
              className="overflow-hidden rounded-[16px] border border-[#E8EAED] bg-white"
              style={{ boxShadow: "var(--shadow-s)" }}
            >
              <Image
                src="/images/school-campus-v2.jpg"
                alt="Modern Indian school campus exterior with glass facade and green lawn"
                width={1200}
                height={800}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Row 2: Image Left, Text Right */}
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
          <div className="order-2 md:order-1 md:col-span-6">
            <div
              className="overflow-hidden rounded-[16px] border border-[#E8EAED] bg-white"
              style={{ boxShadow: "var(--shadow-s)" }}
            >
              <Image
                src="/images/classroom-v2.jpg"
                alt="Teacher guiding young students around a bright classroom table"
                width={1200}
                height={800}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          <div className="order-1 space-y-4 md:order-2 md:col-span-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#3C4043]">
              Verified anonymous reviews &amp; private expense diary
            </h2>
            <p className="max-w-[72ch] text-base leading-[1.6] text-[#5F6368]">
              Read honest feedback on teacher attention, homework load, and safety without exposing
              any parent or child identity. Snap receipts into your private diary to track your
              own annual education spend.
            </p>
            <div className="pt-1">
              <Link href="/diary">
                <Button
                  variant="outline"
                  className="rounded-[8px] border-[1.5px] border-[#DADCE0] text-[#4285F4] hover:bg-[#4285F4]/8"
                >
                  Open Private Expense Diary →
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Pilot Schools (2-Column Asymmetric Cards) */}
      <section className="space-y-6 rounded-[16px] border border-[#E8EAED] bg-[#F8F9FA] p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#3C4043]">
              Andheri West Pilot Schools
            </h2>
            <p className="text-sm text-[#5F6368] mt-1">
              Deep local cost and review coverage across 5 pilot institutions.
            </p>
          </div>
          <Link href="/explore" className="text-sm font-medium text-[#4285F4] hover:underline">
            View all 5 schools →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {featuredSchools.slice(0, 4).map((school) => (
            <Card
              key={school.id}
              className="flex flex-col justify-between rounded-[8px] border border-[#E8EAED] bg-white transition-shadow duration-200 hover:shadow-md"
              style={{ boxShadow: "var(--shadow-s)" }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="rounded-[8px] bg-[#F8F9FA] text-[#3C4043]">
                      {school.board}
                    </Badge>
                    <span className="font-mono text-xs text-[#5F6368]">
                      {school.distanceKm} km
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34A853]">
                    <StarSolidIcon className="size-3.5 text-[#FBBC05]" aria-hidden="true" />
                    {school.overallRating.toFixed(1)}
                  </span>
                </div>
                <CardTitle className="text-base font-bold text-[#3C4043] pt-2">
                  <Link href={`/schools/${school.slug}`} className="hover:text-[#4285F4]">
                    {school.name.replace(" (Pilot Seed)", "")}
                  </Link>
                </CardTitle>
                <p className="flex items-center gap-1 text-xs text-[#5F6368]">
                  <MapPinIcon className="size-3.5" aria-hidden="true" />
                  <span>{school.locality}, {school.city}</span>
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-baseline justify-between border-t border-[#E8EAED] pt-3 text-sm">
                  <span className="text-xs text-[#5F6368]">Est. annual total</span>
                  <span className="font-mono font-semibold text-[#3C4043]">
                    {formatINR(school.estimatedAnnualCost)}
                  </span>
                </div>
                <Link href={`/schools/${school.slug}`} className="block">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full rounded-[8px] border-[1.5px] border-[#DADCE0] text-[#4285F4] hover:bg-[#4285F4]/8"
                  >
                    View Cost &amp; Reviews
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Deep Charcoal Footer (#3C4043, no pure #000000) */}
      <footer className="rounded-[16px] bg-[#3C4043] px-6 py-10 text-white sm:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-2.5 md:col-span-5">
            <div className="text-xl font-bold tracking-tight text-white">
              SchoolLens
            </div>
            <p className="text-xs text-white/75 max-w-sm leading-relaxed">
              Independent education transparency. Built with DPDP Act 2023 data minimization.
            </p>
          </div>

          <div className="space-y-2 md:col-span-3 text-xs">
            <div className="font-semibold text-white">Platform</div>
            <ul className="space-y-1.5 text-white/75">
              <li><Link href="/explore" className="hover:text-white">Explore Schools</Link></li>
              <li><Link href="/compare" className="hover:text-white">Compare Matrix</Link></li>
              <li><Link href="/diary" className="hover:text-white">Expense Diary</Link></li>
              <li><Link href="/signup" className="hover:text-white">Parent Sign Up</Link></li>
            </ul>
          </div>

          <div className="space-y-2 md:col-span-4">
            <div className="text-xs font-semibold text-white">
              Get Mumbai locality launch updates
            </div>
            {subscribed ? (
              <p className="text-xs text-[#81C995] font-medium" role="status">
                Subscribed—we will notify you when new localities open.
              </p>
            ) : (
              <form onSubmit={handleNewsletter} className="flex items-center gap-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <Input
                  id="footer-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="h-10 rounded-[8px] border-white/20 bg-white/10 text-white placeholder:text-white/55"
                />
                <Button
                  type="submit"
                  className="h-10 shrink-0 rounded-[8px] bg-[#4285F4] px-4 font-semibold text-white hover:bg-[#3574E2]"
                >
                  Notify Me
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-[11px] text-white/65">
          <span>© 2026 SchoolLens India</span>
          <span>Privacy Policy · Review Policy · Terms</span>
        </div>
      </footer>
    </div>
  );
}
