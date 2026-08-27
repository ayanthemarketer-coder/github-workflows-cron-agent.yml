import { describe, expect, it } from "vitest";
import { calculateScenario, canAddToOutreach, dedupeHandles, qualifyProspect, stopSequenceOnReply, type ProspectInput } from "./domain";
const base:ProspectInput={name:"Founder",instagramHandle:"founder",followerCount:10_000,founderGender:"MALE",country:"US",compatibility:"APPEARS_COMPATIBLE",alreadyContacted:false,duplicate:false,essentialEvidenceComplete:true,commercialFunnel:true,highTicketOffer:true,evidenceUrls:["https://example.com"]};
describe("qualification hard filters",()=>{
  it.each([[9999,"REJECTED"],[10000,"QUALIFIED"],[100000,"QUALIFIED"],[100001,"REJECTED"]] as const)("followers %s => %s",(count,decision)=>expect(qualifyProspect({...base,followerCount:count}).decision).toBe(decision));
  it("unknown followers are not verified",()=>expect(qualifyProspect({...base,followerCount:null}).decision).toBe("MANUAL_REVIEW"));
  it("duplicates are rejected",()=>expect(qualifyProspect({...base,duplicate:true}).hardFilter).toBe("DUPLICATE"));
});
it("deduplicates normalized handles",()=>expect(dedupeHandles(["@Jordan","jordan"," Other "])).toEqual(["jordan","other"]));
it("reply stops pending sequence",()=>expect(stopSequenceOnReply([{status:"PENDING",scheduledAt:"x"},{status:"SENT",scheduledAt:"y"}]).map(x=>x.status)).toEqual(["CANCELLED","SENT"]));
it("suppressed prospects cannot enter outreach",()=>expect(canAddToOutreach(true,"QUALIFIED")).toBe(false));
it("financial scenario math is correct",()=>expect(calculateScenario({traffic:1000,cpc:2,optInRate:.2,bookingRate:.1,showRate:.5,closeRate:.2,highTicketPrice:5000})).toEqual({spend:2000,leads:200,bookings:20,shows:10,sales:2,revenue:10000}));
