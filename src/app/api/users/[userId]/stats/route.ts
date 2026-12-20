import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";
import { calculateOverlap } from "@/lib/match/calculateOverlap";
import { calculateMatchScore } from "@/lib/match/calculateMatchScore";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId: viewerId } = await auth();
    const { userId } = await params;

    const [connectionsCount, targetRoutes] = await Promise.all([
      prisma.match.count({
        where: {
          status: "accepted",
          is_active: true,
          OR: [{ user1_id: userId }, { user2_id: userId }],
        },
      }),
      prisma.userDailyRoute.findMany({
        where: { user_id: userId, is_active: true },
        orderBy: { created_at: "desc" },
        include: {
          startStation: { select: { name: true } },
          endStation: { select: { name: true } },
        },
      }),
    ]);

    const primaryRoute = targetRoutes[0]
      ? {
          start: targetRoutes[0].startStation.name,
          end: targetRoutes[0].endStation.name,
        }
      : null;

    let matchScore: number | null = null;

    if (viewerId && viewerId !== userId) {
      const [u1, u2] = [viewerId, userId].sort();
      const existingMatch = await prisma.match.findFirst({
        where: { user1_id: u1, user2_id: u2, is_active: true },
        orderBy: { match_score: "desc" },
        select: { match_score: true },
      });

      if (existingMatch?.match_score != null) {
        matchScore = Math.round(Number(existingMatch.match_score));
      } else if (targetRoutes.length > 0) {
        const viewerRoutes = await prisma.userDailyRoute.findMany({
          where: { user_id: viewerId, is_active: true },
          select: { calculated_station_ids_path: true },
        });
        let best = 0;
        for (const vr of viewerRoutes) {
          for (const tr of targetRoutes) {
            const overlap = calculateOverlap(
              vr.calculated_station_ids_path,
              tr.calculated_station_ids_path
            );
            if (overlap.length > 0) {
              const score = calculateMatchScore(
                overlap.length,
                vr.calculated_station_ids_path.length,
                tr.calculated_station_ids_path.length
              );
              if (score > best) best = score;
            }
          }
        }
        if (best > 0) matchScore = Math.round(best);
      }
    }

    return NextResponse.json({
      connectionsCount,
      routesCount: targetRoutes.length,
      primaryRoute,
      matchScore,
    });
  } catch (error) {
    console.error("GET /api/users/[userId]/stats error:", error);
    return NextResponse.json(
      { error: "Failed to load profile stats" },
      { status: 500 }
    );
  }
}
