import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/logs - Get all logs or filter by date range
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get("date");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search");

    let where: Record<string, unknown> = {};

    if (date) {
      // Get log for specific date
      where.date = new Date(date);
    } else if (startDate && endDate) {
      // Get logs in date range
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (search) {
      where.content = {
        contains: search,
        mode: "insensitive",
      };
    }

    const logs = await prisma.workLog.findMany({
      where,
      orderBy: { date: "desc" },
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error("Error fetching logs:", error);
    return NextResponse.json(
      { error: "Failed to fetch logs" },
      { status: 500 }
    );
  }
}

// POST /api/logs - Create or update a log
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, content } = body;

    if (!date || !content) {
      return NextResponse.json(
        { error: "Date and content are required" },
        { status: 400 }
      );
    }

    const logDate = new Date(date);

    // Upsert - create or update
    const log = await prisma.workLog.upsert({
      where: { date: logDate },
      update: { content },
      create: { date: logDate, content },
    });

    return NextResponse.json(log);
  } catch (error) {
    console.error("Error saving log:", error);
    return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
  }
}
