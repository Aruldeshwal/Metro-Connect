import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const matches = await prisma.match.findMany({
      where: {
        is_active: true,
        OR: [{ user1_id: userId }, { user2_id: userId }],
      },
      include: {
        user1: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            occupation: true,
          },
        },
        user2: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            occupation: true,
          },
        },
        route1: {
          include: {
            startStation: { select: { name: true } },
            endStation: { select: { name: true } },
          },
        },
        route2: {
          include: {
            startStation: { select: { name: true } },
            endStation: { select: { name: true } },
          },
        },
      },
      orderBy: { match_timestamp: "desc" },
    });

    const formatted = matches.map((match) => {
      const isUser1 = match.user1_id === userId;
      return {
        id: match.id,
        status: match.status,
        matchScore: match.match_score ? Number(match.match_score) : 0,
        overlappingCount: match.overlapping_stations_count,
        matchTimestamp: match.match_timestamp.toISOString(),
        otherUser: isUser1 ? match.user2 : match.user1,
        otherRoute: isUser1 ? match.route2 : match.route1,
        myRoute: isUser1 ? match.route1 : match.route2,
      };
    });

    return NextResponse.json({
      matches: formatted,
      pending: formatted.filter((m) => m.status === "pending"),
      accepted: formatted.filter((m) => m.status === "accepted"),
    });
  } catch (error) {
    console.error("GET /api/matches error:", error);
    return NextResponse.json(
      { error: "Failed to load matches" },
      { status: 500 }
    );
  }
}
