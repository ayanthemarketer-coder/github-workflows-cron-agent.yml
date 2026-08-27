import { prospectInputSchema, qualifyProspect } from "@/lib/domain";
export async function POST(req:Request){const parsed=prospectInputSchema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Invalid prospect",issues:parsed.error.flatten()},{status:400});return Response.json(qualifyProspect(parsed.data));}
