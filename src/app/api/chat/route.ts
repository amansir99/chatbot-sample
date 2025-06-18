import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { message } = await req.json();
  if (!message) {
    return NextResponse.json({ error: "No message provided." }, { status: 400 });
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    return NextResponse.json({ error: "Gemini API key not set." }, { status: 500 });
  }

  try {
    // Use gemini-2.0-flash, which is available for this API key
    const modelName = "gemini-2.0-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`;
    
    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
        },
      }),
    });

    const data = await geminiRes.json();
    console.log("Gemini API status:", geminiRes.status);
    console.log("Gemini API response:", JSON.stringify(data, null, 2));

    if (!geminiRes.ok) {
      return NextResponse.json({
        error: `Gemini API error: ${geminiRes.status} ${geminiRes.statusText}`,
        details: data
      }, { status: geminiRes.status });
    }

    const aiReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't understand that.";
    return NextResponse.json({ reply: aiReply });
  } catch (err) {
    console.error("Gemini API fetch error:", err);
    return NextResponse.json({ 
      error: "Failed to contact Gemini API.", 
      details: String(err) 
    }, { status: 500 });
  }
}
