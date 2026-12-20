import { auth, currentUser as getClerkUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";
import {
  buildIcebreakerPrompt,
  buildLocalBioIcebreakers,
  getIcebreakerSignals,
} from "@/lib/ai/prompts/buildIcebreakerPrompt";
import { generateWithProvider } from "@/lib/ai/providers/fallback";
import { parseAIStringArray } from "@/lib/parsers/parseAIResponse";
import { getMatchWithUsersAndRoutes } from "@/server/queries/match";
import { getRecentMessages } from "@/server/queries/message";

async function ensureCurrentUser(userId: string) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (existing) return existing;

  const clerkUser = await getClerkUser();
  if (!clerkUser || clerkUser.id !== userId) return null;

  return prisma.user.create({
    data: {
      id: userId,
      email: clerkUser.primaryEmailAddress?.emailAddress || null,
      name:
        `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
        clerkUser.username ||
        "Commuter",
      profile_picture_url: clerkUser.imageUrl || null,
      interests: [],
    },
  });
}

export async function POST(req: Request) {
  try {
    const { userId: authUserId } = await auth();
    if (!authUserId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { targetUserId, conversationId, matchId } = body || {};

    if (!targetUserId || typeof targetUserId !== "string") {
      return Response.json(
        { error: "targetUserId is required" },
        { status: 400 }
      );
    }

    if (targetUserId === authUserId) {
      return Response.json(
        { error: "Cannot generate icebreakers for yourself" },
        { status: 400 }
      );
    }

    const [currentUser, targetUser] = await Promise.all([
      ensureCurrentUser(authUserId),
      prisma.user.findUnique({ where: { id: targetUserId } }),
    ]);

    if (!currentUser || !targetUser) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Load optional match context (explicit matchId or best active match between the pair)
    let matchContext: {
      match_score?: number | null;
      overlapping_stations_count?: number;
      routeLabel?: string | null;
    } | null = null;

    if (matchId && typeof matchId === "string") {
      const m = await getMatchWithUsersAndRoutes(matchId);
      if (m) {
        const targetRoute = m.user1_id === targetUserId ? m.route1 : m.route2;
        matchContext = {
          match_score: m.match_score ? Number(m.match_score) : null,
          overlapping_stations_count: m.overlapping_stations_count,
          routeLabel: targetRoute
            ? `${targetRoute.startStation.name} → ${targetRoute.endStation.name}`
            : null,
        };
      }
    } else {
      const [u1, u2] = [authUserId, targetUserId].sort();
      const m = await prisma.match.findFirst({
        where: { user1_id: u1, user2_id: u2, is_active: true },
        orderBy: { match_timestamp: "desc" },
        include: {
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
      });
      if (m) {
        const targetRoute = m.user1_id === targetUserId ? m.route1 : m.route2;
        matchContext = {
          match_score: m.match_score ? Number(m.match_score) : null,
          overlapping_stations_count: m.overlapping_stations_count,
          routeLabel: targetRoute
            ? `${targetRoute.startStation.name} → ${targetRoute.endStation.name}`
            : null,
        };
      }
    }

    const recentMessages =
      conversationId && typeof conversationId === "string"
        ? await getRecentMessages(conversationId)
        : [];

    const basedOn = getIcebreakerSignals({
      currentUser,
      targetUser,
      match: matchContext,
    });

    const prompt = buildIcebreakerPrompt({
      currentUser,
      targetUser,
      match: matchContext,
      recentMessages,
    });

    try {
      const { text, provider } = await generateWithProvider(prompt);
      const suggestions = parseAIStringArray(text, 4);

      if (suggestions.length > 0) {
        return Response.json({
          suggestions,
          provider,
          basedOn,
          hasBio: Boolean(targetUser.bio?.trim()),
        });
      }
    } catch (aiError) {
      console.warn(
        "AI icebreaker providers unavailable, using bio-aware fallback:",
        aiError instanceof Error ? aiError.message : aiError
      );
    }

    // Bio-aware local fallback so users always receive tailored openers
    const fallbackSuggestions = buildLocalBioIcebreakers({
      currentUser,
      targetUser,
      match: matchContext,
    });

    return Response.json({
      suggestions: fallbackSuggestions,
      provider: "bio-fallback",
      basedOn,
      hasBio: Boolean(targetUser.bio?.trim()),
    });
  } catch (error) {
    console.error("POST /api/icebreaker/generate error:", error);
    return Response.json(
      { error: "Failed to generate icebreakers" },
      { status: 500 }
    );
  }
}
