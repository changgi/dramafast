import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "dramafast",
    version: "0.1.0",
    time: new Date().toISOString(),
    supabase: isSupabaseConfigured(),
    polar: Boolean(process.env.POLAR_ACCESS_TOKEN),
  });
}
