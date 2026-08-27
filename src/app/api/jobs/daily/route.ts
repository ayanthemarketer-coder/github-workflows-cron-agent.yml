import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/server";
export async function POST(req:Request){
  if(!env.CRON_SECRET||req.headers.get("authorization")!==`Bearer ${env.CRON_SECRET}`)return Response.json({error:"Unauthorized"},{status:401});
  const key=req.headers.get("idempotency-key"); if(!key)return Response.json({error:"Missing idempotency key"},{status:400});
  try{const db=createAdminClient();const {data,error}=await db.from("research_jobs").upsert({user_id:null,job_key:`daily:${key}`,job_type:"DAILY_PIPELINE",status:"QUEUED",payload:{minimum:40,desired:60}},{onConflict:"job_key"}).select("id,status").single();if(error)throw error;return Response.json({accepted:true,job:data},{status:202});}catch(error){return Response.json({error:error instanceof Error?error.message:"Job creation failed"},{status:503});}
}
