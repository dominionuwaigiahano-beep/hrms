// Supabase configuration and initialized client.
//
// Get these two values from: Supabase Dashboard -> Project Settings -> API
//   - Project URL
//   - anon / public key   (safe to expose in frontend code — it's rate-limited
//                          and access is controlled by Row Level Security policies)
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://sbwqewpltokkajghfsol.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNid3Fld3BsdG9ra2FqZ2hmc29sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3ODI2OTAsImV4cCI6MjA5OTM1ODY5MH0.5cLExugb1NnY-2sAT24ShtzhAmsROh4D3YmZN_d5DcI";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const PROPERTY_IMAGES_BUCKET = "property-images";
