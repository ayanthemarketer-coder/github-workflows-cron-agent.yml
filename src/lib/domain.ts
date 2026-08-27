import { z } from "zod";

export const compatibilitySchema = z.enum(["APPEARS_COMPATIBLE","MANUAL_REVIEW","APPEARS_INCOMPATIBLE"]);
export type Compatibility = z.infer<typeof compatibilitySchema>;
export type Decision = "QUALIFIED" | "POSSIBLE" | "REJECTED" | "MANUAL_REVIEW";

export const prospectInputSchema = z.object({
  name: z.string().min(2).max(160),
  instagramHandle: z.string().trim().regex(/^@?[a-zA-Z0-9._]{1,30}$/).transform(v => v.replace(/^@/, "").toLowerCase()),
  followerCount: z.number().int().nonnegative().nullable(),
  founderGender: z.enum(["MALE","FEMALE","UNKNOWN"]),
  country: z.enum(["US","UK","CA","AU","OTHER","UNKNOWN"]),
  compatibility: compatibilitySchema,
  website: z.string().url().nullable().optional(),
  alreadyContacted: z.boolean().default(false),
  duplicate: z.boolean().default(false),
  essentialEvidenceComplete: z.boolean().default(false),
  commercialFunnel: z.boolean().default(false),
  highTicketOffer: z.boolean().default(false),
  evidenceUrls: z.array(z.string().url()).default([]),
});
export type ProspectInput = z.infer<typeof prospectInputSchema>;

export type Qualification = { decision: Decision; score: number; reason: string; hardFilter?: string };

export function qualifyProspect(input: ProspectInput): Qualification {
  if (input.duplicate) return { decision:"REJECTED", score:0, reason:"Duplicate prospect", hardFilter:"DUPLICATE" };
  if (input.alreadyContacted) return { decision:"REJECTED", score:0, reason:"Already contacted", hardFilter:"CONTACTED" };
  if (input.followerCount == null) return { decision:"MANUAL_REVIEW", score:0, reason:"Follower count is unverified", hardFilter:"FOLLOWERS_UNKNOWN" };
  if (input.followerCount < 10_000 || input.followerCount > 100_000) return { decision:"REJECTED", score:0, reason:"Outside verified follower range", hardFilter:"FOLLOWER_RANGE" };
  if (input.founderGender !== "MALE") return { decision: input.founderGender === "UNKNOWN" ? "MANUAL_REVIEW" : "REJECTED", score:0, reason:"Founder does not match configured primary criteria", hardFilter:"FOUNDER_CRITERIA" };
  if (input.compatibility === "APPEARS_INCOMPATIBLE") return { decision:"REJECTED", score:0, reason:"Business appears incompatible", hardFilter:"COMPATIBILITY" };
  if (input.compatibility === "MANUAL_REVIEW") return { decision:"MANUAL_REVIEW", score:0, reason:"Compatibility requires operator review", hardFilter:"COMPATIBILITY_REVIEW" };
  if (!input.essentialEvidenceComplete || input.evidenceUrls.length === 0) return { decision:"MANUAL_REVIEW", score:0, reason:"Essential evidence is missing", hardFilter:"EVIDENCE" };
  let score = 55;
  if (["US","UK","CA","AU"].includes(input.country)) score += 15;
  if (input.commercialFunnel) score += 15;
  if (input.highTicketOffer) score += 15;
  return { decision: score >= 80 ? "QUALIFIED" : "POSSIBLE", score, reason: score >= 80 ? "Hard filters passed with strong commercial signals" : "Hard filters passed; more commercial evidence needed" };
}

export type FinancialInputs = { traffic:number; cpc:number; optInRate:number; bookingRate:number; showRate:number; closeRate:number; highTicketPrice:number };
export function calculateScenario(i: FinancialInputs) {
  const leads=i.traffic*i.optInRate, bookings=leads*i.bookingRate, shows=bookings*i.showRate, sales=shows*i.closeRate;
  return { spend:i.traffic*i.cpc, leads, bookings, shows, sales, revenue:sales*i.highTicketPrice };
}

export type SequenceStep = { status:"PENDING"|"SENT"|"CANCELLED"; scheduledAt:string };
export function stopSequenceOnReply(steps:SequenceStep[]) { return steps.map(s => s.status === "PENDING" ? {...s,status:"CANCELLED" as const}:s); }
export function normalizeHandle(v:string){ return v.trim().replace(/^@/,"").toLowerCase(); }
export function dedupeHandles(values:string[]){ return [...new Set(values.map(normalizeHandle).filter(Boolean))]; }
export function canAddToOutreach(suppressed:boolean, decision:Decision){ return !suppressed && decision === "QUALIFIED"; }
