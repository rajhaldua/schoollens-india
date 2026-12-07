export type BoardType = "CBSE" | "ICSE" | "IB" | "IGCSE" | "State Board";
export type SchoolType = "co_ed" | "boys" | "girls";
export type FeeSourceType = "official" | "parent_reported" | "ai_estimated";
export type FeeFrequency = "annual" | "quarterly" | "monthly" | "one_time" | "optional";
export type ConfidenceLevel = "high" | "medium" | "low" | "insufficient";
export type ModerationStatus = "pending" | "approved" | "rejected" | "flagged";
export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";

export interface FeeLineItem {
  id: string;
  category:
    | "Tuition fees"
    | "Admission & annual charges"
    | "Books & stationery"
    | "Uniforms"
    | "Transport"
    | "Meals"
    | "Activities & events"
    | "Sports & extracurricular"
    | "Miscellaneous";
  amount: number;
  frequency: FeeFrequency;
  sourceType: FeeSourceType;
  sampleSize?: number;
  confidence: ConfidenceLevel;
  lastVerifiedAt: string;
}

export interface CostHistoryPoint {
  academicYear: string;
  officialTuition: number;
  actualParentTotal: number;
}

export interface TransportRoute {
  routeName: string;
  pickupAreas: string[];
  avgCommuteMins: number;
  annualFee: number;
  reportedByCount: number;
}

export interface School {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  city: string;
  locality: string;
  distanceKm: number;
  board: BoardType;
  schoolType: SchoolType;
  isBoarding: boolean;
  classesOffered: string;
  medium: string;
  website: string;
  isDevelopmentSeed: boolean;
  overallRating: number;
  verifiedParentCount: number;
  reviewCount: number;
  estimatedAnnualCost: number;
  officialTuitionCost: number;
  dataFreshness: string;
  confidenceLevel: ConfidenceLevel;
  keyStrengths: string[];
  keyConcerns: string[];
  facilities: string[];
  feesByGrade: Record<string, FeeLineItem[]>;
  costHistory: CostHistoryPoint[];
  transportRoutes: TransportRoute[];
  admissionInfo: {
    eligibility: string;
    window: string;
    process: string;
    documentsRequired: string[];
  };
}

export interface Review {
  id: string;
  schoolId: string;
  schoolName?: string;
  academicYear: string;
  gradeBand: string;
  relationship: "current_parent" | "former_parent" | "alumni";
  ratings: {
    teaching: number;
    teacherAttention: number;
    homework: number;
    academicPressure: number;
    communication: number;
    infrastructure: number;
    safety: number;
    extracurricular: number;
    valueForMoney: number;
  };
  pros: string;
  cons: string;
  unexpectedExpensesNote?: string;
  wouldRecommend: boolean;
  verifiedParent: boolean;
  moderationStatus: ModerationStatus;
  helpfulCount: number;
  createdAt: string;
}

export interface ExpenseEntry {
  id: string;
  schoolId: string;
  schoolName: string;
  academicYear: string;
  category: FeeLineItem["category"];
  amount: number;
  frequency: FeeFrequency;
  expenseDate: string;
  description: string;
  receiptFilename?: string;
  extractedByAi: boolean;
  sharingConsent: boolean;
  createdAt: string;
}

export interface ParentVerificationRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  relationshipType: "current_parent" | "former_parent" | "alumni";
  verificationMethod: string;
  evidenceFilename: string;
  status: VerificationStatus;
  submittedAt: string;
}

export interface DatabaseState {
  schools: School[];
  reviews: Review[];
  expenses: ExpenseEntry[];
  verifications: ParentVerificationRecord[];
  savedSchoolIds: string[];
  parentProfile: {
    city: string;
    locality: string;
    preferredBoard: BoardType | "Any";
    targetGrade: string;
    annualBudget: number;
    plan: "free" | "parent_plus_monthly" | "parent_plus_annual";
  };
}
