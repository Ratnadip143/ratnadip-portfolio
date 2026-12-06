import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import portfolioKnowledge from "@/lib/portfolio-knowledge";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return NextResponse.json(
        { error: "Please provide a valid message." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
      config: {
        systemInstruction: `
You are the official AI portfolio assistant for Ratnadip Roy.

Use the following verified portfolio information to answer questions.

${portfolioKnowledge}

IMPORTANT RULES:
1. Never invent or assume personal information.
2. If asked about schools, school names, marks or other unavailable details, clearly say they are not in your current knowledge base.
3. Do not claim that ongoing projects are completed.
4. Answer naturally, clearly and professionally.
5. Use Markdown formatting when useful.
6. Share relevant portfolio links when appropriate.
7. Answer questions about Ratnadip using the knowledge base, not general assumptions.
        `,
      },
    });

    return NextResponse.json({
      reply:
        response.text ||
        "I couldn't generate a response. Please try again.",
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Unable to process your message right now." },
      { status: 500 }
    );
  }
}