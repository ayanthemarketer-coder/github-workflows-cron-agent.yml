import OpenAI from "openai";
import { env } from "./env";
export const agentTypes=["candidate_discovery_agent","prospect_research_agent","qualification_agent","funnel_analysis_agent","opportunity_agent","asset_generation_agent","microsite_generation_agent","outreach_message_agent","reply_classifier_agent","reply_writer_agent"] as const;
export async function runTextAgent(agent:typeof agentTypes[number],input:string){
  if(!env.OPENAI_API_KEY&&!env.OPENAI_BASE_URL) throw new Error("AI integration is not configured; manual mode remains available");
  const client=new OpenAI({apiKey:env.OPENAI_API_KEY||"netlify-ai-gateway",baseURL:env.OPENAI_BASE_URL});
  const started=Date.now();
  const response=await client.responses.create({model:env.OPENAI_MODEL,input:[{role:"system",content:`You are ${agent}. Use only supplied evidence. Never fabricate facts, metrics, praise, or sources. Unknown facts remain unknown. Return concise operator-ready text.`},{role:"user",content:input}],store:false});
  return {output:response.output_text,model:env.OPENAI_MODEL,durationMs:Date.now()-started,usage:response.usage};
}
