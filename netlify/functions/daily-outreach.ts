import type { Config } from "@netlify/functions";
export default async function dailyOutreach(){
  const base=Netlify.env.get("URL"); const secret=Netlify.env.get("CRON_SECRET");
  if(!base||!secret){console.error("Daily runner configuration missing");return;}
  const response=await fetch(`${base}/api/jobs/daily`,{method:"POST",headers:{authorization:`Bearer ${secret}`,"idempotency-key":new Date().toISOString().slice(0,10)}});
  if(!response.ok) throw new Error(`Daily runner failed: ${response.status}`);
}
export const config:Config={schedule:"0 5 * * *"};
