"use client";

import React, { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type {
  ExpenseEntry,
  FeeFrequency,
  FeeLineItem,
  ParentVerificationRecord,
  School,
} from "@/lib/types";
import { formatINR } from "@/lib/format";
import {
  CameraIcon,
  ShieldCheckIcon,
  ThreeStarsIcon,
  UserBadgeCheckIcon,
  WalletIcon,
} from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Props {
  schools: School[];
  initialExpenses: ExpenseEntry[];
  initialVerifications: ParentVerificationRecord[];
}

const CATEGORIES: FeeLineItem["category"][] = [
  "Tuition fees",
  "Admission & annual charges",
  "Books & stationery",
  "Uniforms",
  "Transport",
  "Meals",
  "Activities & events",
  "Sports & extracurricular",
  "Miscellaneous",
];

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function DiaryClient({
  schools,
  initialExpenses,
  initialVerifications,
}: Props) {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(initialExpenses);
  const [verifications, setVerifications] =
    useState<ParentVerificationRecord[]>(initialVerifications);

  // Manual / Confirmed Expense Form
  const [schoolId, setSchoolId] = useState(schools[0]?.id || "");
  const [category, setCategory] = useState<FeeLineItem["category"]>("Tuition fees");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState<FeeFrequency>("annual");
  const [expenseDate, setExpenseDate] = useState("2026-05-10");
  const [description, setDescription] = useState("");
  const [sharingConsent, setSharingConsent] = useState(false);
  const [extractedByAi, setExtractedByAi] = useState(false);
  const [receiptFilename, setReceiptFilename] = useState<string | undefined>(undefined);
  const [savingExpense, setSavingExpense] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Receipt AI extraction
  const [extracting, setExtracting] = useState(false);
  const [sampleBillText, setSampleBillText] = useState("");
  const [aiProviderLabel, setAiProviderLabel] = useState<string | null>(null);

  // Verification submission
  const [verSchoolId, setVerSchoolId] = useState(schools[0]?.id || "");
  const [verMethod, setVerMethod] = useState("Fee Receipt (Redacted)");
  const [verFilename, setVerFilename] = useState("redacted_fee_receipt.pdf");
  const [submittingVer, setSubmittingVer] = useState(false);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const handleReceiptFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    setStatusMsg(null);
    try {
      let base64Data: string | undefined;
      if (file.type.startsWith("image/")) {
        base64Data = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || "");
            resolve(res.split(",")[1] || "");
          };
          reader.readAsDataURL(file);
        });
      }

      const res = await fetch("/api/ai/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          base64Data,
          rawText: sampleBillText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.extracted) {
        if (data.extracted.schoolId) setSchoolId(data.extracted.schoolId);
        if (data.extracted.category) setCategory(data.extracted.category);
        if (data.extracted.amount) setAmount(String(data.extracted.amount));
        if (data.extracted.frequency) setFrequency(data.extracted.frequency);
        if (data.extracted.expenseDate) setExpenseDate(data.extracted.expenseDate);
        if (data.extracted.description) setDescription(data.extracted.description);
        setReceiptFilename(file.name);
        setExtractedByAi(true);
        setAiProviderLabel(data.provider);
        setStatusMsg(
          "Receipt extracted. Please review and confirm the fields below before saving."
        );
      }
    } finally {
      setExtracting(false);
    }
  };

  const handleParseSampleText = async () => {
    if (!sampleBillText.trim()) return;
    setExtracting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/ai/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: "pasted_bill.txt",
          rawText: sampleBillText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.extracted) {
        if (data.extracted.schoolId) setSchoolId(data.extracted.schoolId);
        if (data.extracted.category) setCategory(data.extracted.category);
        if (data.extracted.amount) setAmount(String(data.extracted.amount));
        if (data.extracted.frequency) setFrequency(data.extracted.frequency);
        if (data.extracted.description) setDescription(data.extracted.description);
        setReceiptFilename("pasted_bill.txt");
        setExtractedByAi(true);
        setAiProviderLabel(data.provider);
        setStatusMsg("Bill text parsed. Confirm or edit the fields before saving.");
      }
    } finally {
      setExtracting(false);
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExpense(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId,
          category,
          amount: Number(amount),
          frequency,
          expenseDate,
          description,
          receiptFilename,
          extractedByAi,
          sharingConsent,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setExpenses((prev) => [data.expense, ...prev]);
        setAmount("");
        setDescription("");
        setReceiptFilename(undefined);
        setExtractedByAi(false);
        setSharingConsent(false);
        setStatusMsg("Expense saved to your private ledger.");
      } else {
        setStatusMsg(data.error || "Could not save expense.");
      }
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    const res = await fetch(`/api/expenses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setExpenses((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleExportCsv = () => {
    const header = "Date,School,Category,Frequency,Amount (INR),Description,Shared Anonymously\n";
    const rows = expenses
      .map(
        (e) =>
          `${e.expenseDate},"${e.schoolName}","${e.category}",${e.frequency},${e.amount},"${e.description}",${e.sharingConsent}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "schoollens-annual-expenses-2025-26.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingVer(true);
    try {
      const res = await fetch("/api/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolId: verSchoolId,
          verificationMethod: verMethod,
          evidenceFilename: verFilename,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setVerifications((prev) => [data.verification, ...prev]);
      }
    } finally {
      setSubmittingVer(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Private Expense Diary &amp; Receipt AI
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your actual annual education spend. Bills and transactions are private by default.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={handleExportCsv}>
          Export Annual CSV
        </Button>
      </div>

      {/* Summary + Category Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <WalletIcon className="size-5 text-primary" aria-hidden="true" />
              <span>2025–26 Recorded Spend</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-3xl font-semibold text-foreground">
                {formatINR(totalSpent)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Across {expenses.length} recorded bills · ~{formatINR(Math.round(totalSpent / 12))}
                /month
              </div>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {byCategory.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Receipt Reader + Confirmation Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ThreeStarsIcon className="size-5 text-primary" aria-hidden="true" />
              <span>AI Receipt Reader &amp; Expense Entry</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Upload a fee receipt photo/PDF or paste bill text. AI extracts details for your
              confirmation—nothing is saved or shared without your approval.
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="receipt-upload"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground"
                >
                  <CameraIcon className="size-4" aria-hidden="true" />
                  <span>{extracting ? "Extracting..." : "Upload / Snap Receipt"}</span>
                  <input
                    id="receipt-upload"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleReceiptFile}
                    className="sr-only"
                  />
                </label>
                {aiProviderLabel && (
                  <Badge variant="outline">Parser: {aiProviderLabel}</Badge>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  value={sampleBillText}
                  onChange={(e) => setSampleBillText(e.target.value)}
                  placeholder="Or paste bill text, e.g. 'CP Goenka Q2 bus transport ₹10500'"
                  aria-label="Paste bill text to parse"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleParseSampleText}
                  disabled={extracting}
                >
                  Extract Text
                </Button>
              </div>
            </div>

            {statusMsg && (
              <div
                role="status"
                className="rounded-lg border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs text-foreground"
              >
                {statusMsg}
              </div>
            )}

            <form onSubmit={handleSaveExpense} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="exp-school" className="block text-xs font-medium mb-1">
                    School
                  </label>
                  <select
                    id="exp-school"
                    value={schoolId}
                    onChange={(e) => setSchoolId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="exp-category" className="block text-xs font-medium mb-1">
                    Expense Category
                  </label>
                  <select
                    id="exp-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeeLineItem["category"])}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="exp-amount" className="block text-xs font-medium mb-1">
                    Amount (INR) *
                  </label>
                  <Input
                    id="exp-amount"
                    type="text"
                    inputMode="numeric"
                    pattern="\d+"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 23000"
                  />
                </div>

                <div>
                  <label htmlFor="exp-freq" className="block text-xs font-medium mb-1">
                    Payment Frequency
                  </label>
                  <select
                    id="exp-freq"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as FeeFrequency)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="annual">Annual</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="monthly">Monthly</option>
                    <option value="one_time">One-time</option>
                    <option value="optional">Optional</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="exp-date" className="block text-xs font-medium mb-1">
                    Payment Date
                  </label>
                  <Input
                    id="exp-date"
                    type="date"
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="exp-desc" className="block text-xs font-medium mb-1">
                    Description
                  </label>
                  <Input
                    id="exp-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Term 2 tuition receipt"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-1 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharingConsent}
                  onChange={(e) => setSharingConsent(e.target.checked)}
                  className="mt-0.5 size-4 accent-primary"
                />
                <span>
                  I consent to contribute this amount anonymously to aggregate school cost statistics
                  (your bill file and identity are never published).
                </span>
              </label>

              <Button type="submit" disabled={savingExpense}>
                {savingExpense ? "Saving..." : "Confirm & Save Expense"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Expense Ledger */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Private Expense Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            tabIndex={0}
            role="region"
            aria-label="Private expense ledger"
            className="sl-table-wrapper sl-responsive-table"
          >
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 px-4">School &amp; Description</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Amount</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    <th className="py-3 pr-4 text-left font-normal text-muted-foreground">
                      {exp.expenseDate}
                    </th>
                    <td data-label="School" className="py-3 px-4">
                      <div className="font-medium text-foreground">{exp.description}</div>
                      <div className="text-xs text-muted-foreground">{exp.schoolName}</div>
                    </td>
                    <td data-label="Category" className="py-3 px-4">
                      <Badge variant="secondary">{exp.category}</Badge>
                    </td>
                    <td data-label="Amount" className="py-3 px-4 font-semibold">
                      {formatINR(exp.amount)}
                    </td>
                    <td data-label="Action" className="py-3 pl-4 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteExpense(exp.id)}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Private Parent Verification */}
      <Card id="verify">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserBadgeCheckIcon className="size-5 text-primary" aria-hidden="true" />
            <span>Private Parent Verification</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Verification proves school association privately. Only an aggregate “Verified parent”
            indicator is shown on your anonymous reviews.
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleSubmitVerification} className="lg:col-span-6 space-y-3">
            <div>
              <label htmlFor="ver-school" className="block text-xs font-medium mb-1">
                Associated School
              </label>
              <select
                id="ver-school"
                value={verSchoolId}
                onChange={(e) => setVerSchoolId(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ver-method" className="block text-xs font-medium mb-1">
                Evidence Type (Redact child name before uploading)
              </label>
              <select
                id="ver-method"
                value={verMethod}
                onChange={(e) => setVerMethod(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option>Fee Receipt (Redacted)</option>
                <option>School ID Card (Child name masked)</option>
                <option>Parent Portal Screenshot</option>
              </select>
            </div>
            <div>
              <label htmlFor="ver-file" className="block text-xs font-medium mb-1">
                Document Reference
              </label>
              <Input
                id="ver-file"
                value={verFilename}
                onChange={(e) => setVerFilename(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={submittingVer}>
              {submittingVer ? "Submitting..." : "Submit for Private Verification"}
            </Button>
          </form>

          <div className="lg:col-span-6 space-y-2.5">
            <div className="text-xs font-medium text-muted-foreground">Your Verification Records</div>
            {verifications.map((ver) => (
              <div
                key={ver.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-xs"
              >
                <div>
                  <div className="font-medium text-foreground">{ver.schoolName}</div>
                  <div className="text-muted-foreground">
                    {ver.verificationMethod} · {ver.submittedAt}
                  </div>
                </div>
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
              </div>
            ))}
            <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-2.5 text-[11px] text-muted-foreground">
              <ShieldCheckIcon className="size-4 text-primary shrink-0" aria-hidden="true" />
              <span>
                Compliant with DPDP Act 2023 minimization: no child names, photos, or birth dates
                are stored.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
