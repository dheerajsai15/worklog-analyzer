import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";

type LLMProvider = "openai" | "anthropic" | "ollama";

function getModel(provider: LLMProvider) {
  switch (provider) {
    case "openai":
      return openai("gpt-4o");
    case "anthropic":
      return anthropic("claude-3-5-sonnet-20241022");
    case "ollama":
      // For Ollama, we'll use a custom fetch approach
      throw new Error("Ollama support requires custom implementation");
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { startDate, endDate, criteria, provider } = body;

    if (!startDate || !endDate || !criteria || !provider) {
      return NextResponse.json(
        { error: "startDate, endDate, criteria, and provider are required" },
        { status: 400 }
      );
    }

    // Fetch work logs in the date range
    const logs = await prisma.workLog.findMany({
      where: {
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      },
      orderBy: { date: "asc" },
    });

    if (logs.length === 0) {
      return NextResponse.json(
        { error: "No work logs found in the specified date range" },
        { status: 404 }
      );
    }

    // Format logs for the prompt
    const formattedLogs = logs
      .map((log) => {
        const date = new Date(log.date).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        return `## ${date}\n${log.content}`;
      })
      .join("\n\n");

    // Format criteria
    const formattedCriteria = (criteria as string[])
      .map((c, i) => `${i + 1}. ${c}`)
      .join("\n");

    const systemPrompt = `You are a helpful assistant that analyzes work logs to create performance review summaries. Your task is to map the user's work activities to their evaluation criteria/goals and provide evidence-based summaries.

For each evaluation criterion, you should:
1. Find relevant work entries that demonstrate progress or achievement
2. Quote specific examples from the work logs
3. Provide a concise summary of how the work relates to the goal
4. Give a relevance score from 1-5 (5 being highly relevant)

Respond in JSON format with the following structure:
{
  "results": [
    {
      "goal": "The evaluation criterion",
      "score": 4,
      "summary": "A 2-3 sentence summary of how work relates to this goal",
      "evidence": [
        {
          "date": "Date of the work entry",
          "excerpt": "Relevant quote from the work log"
        }
      ]
    }
  ],
  "overallSummary": "A brief paragraph summarizing the overall performance across all goals"
}`;

    const userPrompt = `Here are my work logs from ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}:

${formattedLogs}

---

Please analyze these work logs against the following evaluation criteria:

${formattedCriteria}

Provide a detailed analysis mapping my work to each criterion with specific evidence.`;

    let resultText: string;

    if (provider === "ollama") {
      // Custom Ollama implementation
      const ollamaUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
      const response = await fetch(`${ollamaUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.2",
          prompt: `${systemPrompt}\n\nUser: ${userPrompt}`,
          stream: false,
          format: "json",
        }),
      });

      if (!response.ok) {
        throw new Error("Ollama request failed");
      }

      const data = await response.json();
      resultText = data.response;
    } else {
      const model = getModel(provider);
      const { text } = await generateText({
        model,
        system: systemPrompt,
        prompt: userPrompt,
      });
      resultText = text;
    }

    // Parse the JSON response
    let parsedResults;
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResults = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch {
      // If parsing fails, return the raw text
      parsedResults = {
        results: [],
        overallSummary: resultText,
        parseError: true,
      };
    }

    return NextResponse.json({
      success: true,
      data: parsedResults,
      logsAnalyzed: logs.length,
      dateRange: { startDate, endDate },
    });
  } catch (error) {
    console.error("Error generating review:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate review" },
      { status: 500 }
    );
  }
}
