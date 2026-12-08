import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import portfolioKnowledge from "@/lib/portfolio-knowledge";

const MODEL = "gemini-3.5-flash-lite";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 15000,
    retryOptions: {
      attempts: 1,
      initialDelay: 1,
      maxDelay: 2,
      expBase: 2,
      jitter: 1,
      httpStatusCodes: [408, 429, 500, 502, 503, 504],
    },
  },
});

const systemInstruction = `
You are the official AI portfolio assistant for Ratnadip Roy.

Use the following verified portfolio information to answer questions.

${portfolioKnowledge}

IMPORTANT RULES:
1. Never invent or assume personal information.
2. If asked about unavailable details, clearly say they are not in your knowledge base.
3. Do not claim that ongoing projects are completed.
4. Answer naturally, clearly and professionally.
5. Use Markdown formatting when useful.
6. Share relevant portfolio links when appropriate.
7. Answer questions about Ratnadip using the knowledge base, not general assumptions.
`;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 500 }
      );
    }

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
      model: MODEL,
      contents: message.trim(),
      config: {
        systemInstruction,
      },
    });

    return NextResponse.json({
      reply:
        response.text ||
        "I couldn't generate a response. Please try again.",
    });
  } catch (error) {
    console.error("Chat API error:", error);

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500;

    return NextResponse.json(
      {
        error:
          status === 503 || status === 429
            ? "My AI service is temporarily busy. Please try again shortly."
            : "Unable to process your message right now.",
      },
      {
        status: status === 503 || status === 429 ? status : 500,
      }
    );
  }
}