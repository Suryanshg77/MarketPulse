import { NextResponse } from "next/server";
import { fetchIndiaLiveAdapters } from "@/lib/adapters";

export async function GET() {
  const data = await fetchIndiaLiveAdapters();
  return NextResponse.json(data);
}