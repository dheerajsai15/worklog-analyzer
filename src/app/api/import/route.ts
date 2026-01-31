import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST /api/import - Import data from JSON
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data) {
      return NextResponse.json(
        { error: "No data provided" },
        { status: 400 }
      );
    }

    const results = {
      workLogs: { imported: 0, skipped: 0 },
      reviews: { imported: 0, skipped: 0 },
      settings: { imported: 0, skipped: 0 },
    };

    // Import work logs
    if (data.workLogs && Array.isArray(data.workLogs)) {
      for (const log of data.workLogs) {
        try {
          await prisma.workLog.upsert({
            where: { date: new Date(log.date) },
            update: { content: log.content },
            create: {
              date: new Date(log.date),
              content: log.content,
            },
          });
          results.workLogs.imported++;
        } catch {
          results.workLogs.skipped++;
        }
      }
    }

    // Import reviews
    if (data.reviews && Array.isArray(data.reviews)) {
      for (const review of data.reviews) {
        try {
          // Check if review with same date range exists
          const existing = await prisma.generatedReview.findFirst({
            where: {
              startDate: new Date(review.startDate),
              endDate: new Date(review.endDate),
              generatedAt: new Date(review.generatedAt),
            },
          });

          if (!existing) {
            await prisma.generatedReview.create({
              data: {
                title: review.title,
                startDate: new Date(review.startDate),
                endDate: new Date(review.endDate),
                criteria: review.criteria,
                results: review.results,
                provider: review.provider,
                generatedAt: new Date(review.generatedAt),
              },
            });
            results.reviews.imported++;
          } else {
            results.reviews.skipped++;
          }
        } catch {
          results.reviews.skipped++;
        }
      }
    }

    // Import settings
    if (data.settings && Array.isArray(data.settings)) {
      for (const setting of data.settings) {
        try {
          await prisma.settings.upsert({
            where: { key: setting.key },
            update: { value: setting.value },
            create: { key: setting.key, value: setting.value },
          });
          results.settings.imported++;
        } catch {
          results.settings.skipped++;
        }
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("Error importing data:", error);
    return NextResponse.json(
      { error: "Failed to import data" },
      { status: 500 }
    );
  }
}
