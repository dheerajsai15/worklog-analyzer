import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/export - Export all data as JSON
export async function GET() {
  try {
    const [logs, reviews, settings] = await Promise.all([
      prisma.workLog.findMany({ orderBy: { date: "asc" } }),
      prisma.generatedReview.findMany({ orderBy: { generatedAt: "desc" } }),
      prisma.settings.findMany(),
    ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      version: "1.0",
      data: {
        workLogs: logs,
        reviews: reviews,
        settings: settings,
      },
    };

    return NextResponse.json(exportData);
  } catch (error) {
    console.error("Error exporting data:", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}
