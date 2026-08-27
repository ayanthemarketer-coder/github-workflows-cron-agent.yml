import { z } from "zod";
const serverSchema=z.object({NEXT_PUBLIC_SUPABASE_URL:z.string().url().optional(),NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:z.string().min(1).optional(),SUPABASE_SERVICE_ROLE_KEY:z.string().min(1).optional(),OPENAI_API_KEY:z.string().min(1).optional(),OPENAI_BASE_URL:z.string().url().optional(),OPENAI_MODEL:z.string().default("gpt-5.4-mini"),CRON_SECRET:z.string().min(24).optional()});
export const env=serverSchema.parse(process.env);
export const integrationState={supabase:Boolean(env.NEXT_PUBLIC_SUPABASE_URL&&env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),serviceRole:Boolean(env.SUPABASE_SERVICE_ROLE_KEY),ai:Boolean(env.OPENAI_API_KEY||env.OPENAI_BASE_URL),cron:Boolean(env.CRON_SECRET)};
