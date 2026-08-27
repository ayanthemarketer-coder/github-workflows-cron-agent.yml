import { integrationState } from "@/lib/env";
export const dynamic="force-dynamic";
export function GET(){return Response.json({ok:true,mode:integrationState.supabase&&integrationState.serviceRole?"connected":"configuration_required",integrations:integrationState,timestamp:new Date().toISOString()},{headers:{"Cache-Control":"no-store"}})}
