import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/reviews - Get all reviews
export async function GET() {
  try {
    const reviews = await prisma.generatedReview.findMany({
      orderBy: { generatedAt: "desc" },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// POST /api/reviews - Save a generated review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, startDate, endDate, criteria, results, provider } = body;

    if (!title || !startDate || !endDate || !criteria || !results || !provider) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const review = await prisma.generatedReview.create({
      data: {
        title,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        criteria,
        results,
        provider,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error("Error saving review:", error);
    return NextResponse.json(
      { error: "Failed to save review" },
      { status: 500 }
    );
  }
}
