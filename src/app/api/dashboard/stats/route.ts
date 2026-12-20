import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      dbUser,
      primaryRoute,
      unreadMessages,
      acceptedMatches,
      pendingMatches,
      recentMessages,
      recentMatches,
    ] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          name: true,
          profile_picture_url: true,
          bio: true,
          occupation: true,
          interests: true,
          social_media_link: true,
          gender: true,
        },
      }),
      prisma.userDailyRoute.findFirst({
        where: { user_id: userId, is_active: true },
        orderBy: { created_at: "desc" },
        include: {
          startStation: { select: { name: true } },
          endStation: { select: { name: true } },
        },
      }),
      prisma.message.count({
        where: {
          sender_id: { not: userId },
          is_read: false,
          conversation: {
            OR: [{ participant1_id: userId }, { participant2_id: userId }],
          },
        },
      }),
      prisma.match.count({
        where: {
          status: "accepted",
          is_active: true,
          OR: [{ user1_id: userId }, { user2_id: userId }],
        },
      }),
      prisma.match.count({
        where: {
          status: "pending",
          is_active: true,
          OR: [{ user1_id: userId }, { user2_id: userId }],
        },
      }),
      prisma.message.findMany({
        where: {
          sender_id: { not: userId },
          conversation: {
            OR: [{ participant1_id: userId }, { participant2_id: userId }],
          },
        },
        orderBy: { timestamp: "desc" },
        take: 3,
        include: {
          sender: { select: { name: true } },
        },
      }),
      prisma.match.findMany({
        where: {
          is_active: true,
          OR: [{ user1_id: userId }, { user2_id: userId }],
        },
        orderBy: { match_timestamp: "desc" },
        take: 4,
        include: {
          user1: { select: { id: true, name: true } },
          user2: { select: { id: true, name: true } },
        },
      }),
    ]);

    // Calculate real profile strength
    const fields = [
      dbUser?.name,
      dbUser?.profile_picture_url,
      dbUser?.bio,
      dbUser?.occupation,
      dbUser?.interests && dbUser.interests.length > 0 ? "ok" : null,
      dbUser?.gender,
      primaryRoute ? "ok" : null,
    ];
    const completed = fields.filter(Boolean).length;
    const profileStrength = Math.round((completed / fields.length) * 100);

    // Average match score across recent matches
    const scores = recentMatches
      .map((m) => (m.match_score ? Number(m.match_score) : null))
      .filter((s): s is number => s !== null);
    const avgMatchScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    // Build real activity feed
    const activity = [
      ...recentMessages.map((msg) => ({
        id: `msg-${msg.id}`,
        text: `New message from ${msg.sender.name}`,
        timestamp: msg.timestamp.toISOString(),
        type: "message" as const,
      })),
      ...recentMatches.map((m) => {
        const other = m.user1_id === userId ? m.user2 : m.user1;
        return {
          id: `match-${m.id}`,
          text:
            m.status === "accepted"
              ? `Connected with ${other.name}`
              : `Connection request with ${other.name}`,
          timestamp: m.match_timestamp.toISOString(),
          type: "match" as const,
        };
      }),
    ]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 5);

    return NextResponse.json({
      profile: dbUser,
      profileStrength,
      primaryRoute: primaryRoute
        ? {
            start: primaryRoute.startStation.name,
            end: primaryRoute.endStation.name,
          }
        : null,
      stats: {
        unreadMessages,
        activeLinks: acceptedMatches,
        pendingRequests: pendingMatches,
        matchAccuracy: avgMatchScore,
      },
      activity,
    });
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard stats" },
      { status: 500 }
    );
  }
}
