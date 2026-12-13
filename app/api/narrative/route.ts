import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyName, topCity, topScore, somCr, contributionPerOrder, breakEvenOrders } =
      body || {};

    const deterministicSummary = `${companyName || "The company"} should prioritize a phased market entry into ${topCity || "the top-ranked metro"} (weighted score ${topScore ?? "N/A"}/100), targeting an estimated ₹${somCr ?? 0} Cr 12-month serviceable obtainable market. Unit-level viability depends on sustaining ₹${contributionPerOrder ?? 0} contribution per order to clear the ${breakEvenOrders ? `${Number(breakEvenOrders).toLocaleString("en-IN")} monthly orders` : "break-even"} threshold before expanding into secondary cities.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        mode: "deterministic",
        narrative: deterministicSummary
      });
    }

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a strategy consultant. Summarize only the exact figures provided by the user into one crisp 3-sentence executive paragraph. Never invent any new numbers or claims."
          },
          {
            role: "user",
            content: JSON.stringify(body)
          }
        ]
      })
    });

    if (!aiRes.ok) {
      return NextResponse.json({
        mode: "deterministic_fallback",
        narrative: deterministicSummary
      });
    }

    const aiJson = await aiRes.json();
    const text =
      aiJson?.choices?.[0]?.message?.content?.trim() || deterministicSummary;

    return NextResponse.json({
      mode: "ai_assisted",
      narrative: text
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to synthesize narrative" },
      { status: 500 }
    );
  }
}