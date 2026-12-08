import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import portfolioKnowledge from "@/lib/portfolio-knowledge";

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const RETRYABLE_STATUSES = [408, 429, 500, 502, 503, 504];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 20000,
    retryOptions: {
      attempts: 2,
      initialDelay: 1,
      maxDelay: 3,
      expBase: 2,
      jitter: 1,
      httpStatusCodes: RETRYABLE_STATUSES,
    },
  },
});

const systemInstruction = `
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
`;

function getErrorStatus(error: unknown): number {
  if (typeof error === "object" && error !== null) {
    if ("status" in error && typeof error.status === "number") {
      return error.status;
    }

    if ("code" in error && typeof error.code === "number") {
      return error.code;
    }
  }

  return 500;
}

async function generateReply(model: string, message: string) {
  return ai.models.generateContent({
    model,
    contents: message,
    config: {
      systemInstruction,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY is missing.");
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

    const userMessage = message.trim();

    // Try the primary model first.
    try {
      const response = await generateReply(PRIMARY_MODEL, userMessage);

      console.info(`Chat response generated using ${PRIMARY_MODEL}.`);

      return NextResponse.json({
        reply:
          response.text ||
          "I couldn't generate a response. Please try again.",
        model: PRIMARY_MODEL,
      });
    } catch (primaryError) {
      const primaryStatus = getErrorStatus(primaryError);

      console.error("Primary Gemini model failed:", {
        model: PRIMARY_MODEL,
        status: primaryStatus,
      });

      // Only switch models for temporary/retryable errors.
      if (!RETRYABLE_STATUSES.includes(primaryStatus)) {
        throw primaryError;
      }
    }

    // Primary model failed temporarily. Try the backup.
    try {
      const response = await generateReply(FALLBACK_MODEL, userMessage);

      console.info(`Chat response generated using fallback ${FALLBACK_MODEL}.`);

      return NextResponse.json({
        reply:
          response.text ||
          "I couldn't generate a response. Please try again.",
        model: FALLBACK_MODEL,
      });
    } catch (fallbackError) {
      const fallbackStatus = getErrorStatus(fallbackError);

      console.error("Fallback Gemini model also failed:", {
        model: FALLBACK_MODEL,
        status: fallbackStatus,
      });

      throw fallbackError;
    }
  } catch (error) {
    const status = getErrorStatus(error);

    console.error("Chat API final error:", { status });

    const isTemporary = RETRYABLE_STATUSES.includes(status);

    return NextResponse.json(
      {
        error: isTemporary
          ? "Both AI services are temporarily busy. Please try again shortly."
          : "Unable to process your message right now.",
      },
      {
        status: isTemporary ? status : 500,
      }
    );
  }
}