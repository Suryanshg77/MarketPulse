import { NextRequest, NextResponse } from "next/server";
import { createDefaultCase } from "@/lib/data";

export async function GET() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  return NextResponse.json({
    storageMode: configured ? "supabase_postgres" : "browser_local",
    defaultCase: createDefaultCase()
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.companyName) {
      return NextResponse.json(
        { error: "companyName is required" },
        { status: 400 }
      );
    }
    return NextResponse.json({
      saved: true,
      updatedAt: new Date().toISOString()
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}