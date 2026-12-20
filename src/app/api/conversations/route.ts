import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";

async function ensureUserExists(userId: string) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (existing) return existing;

  const clerkUser = await currentUser();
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

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureUserExists(userId);

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ participant1_id: userId }, { participant2_id: userId }],
      },
      include: {
        participant1: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            occupation: true,
          },
        },
        participant2: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            occupation: true,
          },
        },
        messages: {
          orderBy: { timestamp: "desc" },
          take: 1,
          select: {
            id: true,
            content: true,
            sender_id: true,
            timestamp: true,
            is_read: true,
          },
        },
      },
      orderBy: [
        { last_message_timestamp: "desc" },
        { updated_at: "desc" },
      ],
    });

    // Gather unread counts & match IDs in parallel
    const formatted = await Promise.all(
      conversations.map(async (conv) => {
        const otherUser =
          conv.participant1_id === userId ? conv.participant2 : conv.participant1;

        const [u1, u2] = [userId, otherUser.id].sort();
        const [unreadCount, match] = await Promise.all([
          prisma.message.count({
            where: {
              conversation_id: conv.id,
              sender_id: { not: userId },
              is_read: false,
            },
          }),
          prisma.match.findFirst({
            where: { user1_id: u1, user2_id: u2, is_active: true },
            orderBy: { match_timestamp: "desc" },
            select: { id: true, match_score: true, status: true },
          }),
        ]);

        return {
          id: conv.id,
          otherUser,
          lastMessage: conv.messages[0] || null,
          unreadCount,
          matchId: match?.id || null,
          matchScore: match?.match_score ? Number(match.match_score) : null,
          last_message_timestamp:
            conv.last_message_timestamp?.toISOString() ||
            conv.updated_at.toISOString(),
        };
      })
    );

    return NextResponse.json({ conversations: formatted });
  } catch (error) {
    console.error("GET /api/conversations error:", error);
    return NextResponse.json(
      { error: "Failed to load conversations" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { targetUserId } = await req.json();
    if (!targetUserId || typeof targetUserId !== "string") {
      return NextResponse.json(
        { error: "targetUserId is required" },
        { status: 400 }
      );
    }

    if (targetUserId === userId) {
      return NextResponse.json(
        { error: "Cannot start a conversation with yourself" },
        { status: 400 }
      );
    }

    await ensureUserExists(userId);

    const targetExists = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        name: true,
        profile_picture_url: true,
        occupation: true,
      },
    });

    if (!targetExists) {
      return NextResponse.json(
        { error: "Target user not found" },
        { status: 404 }
      );
    }

    const [p1, p2] = [userId, targetUserId].sort();

    const conversation = await prisma.conversation.upsert({
      where: {
        participant1_id_participant2_id: {
          participant1_id: p1,
          participant2_id: p2,
        },
      },
      update: {},
      create: {
        participant1_id: p1,
        participant2_id: p2,
      },
    });

    const match = await prisma.match.findFirst({
      where: { user1_id: p1, user2_id: p2, is_active: true },
      orderBy: { match_timestamp: "desc" },
      select: { id: true, match_score: true },
    });

    return NextResponse.json({
      conversation: {
        id: conversation.id,
        otherUser: targetExists,
        lastMessage: null,
        unreadCount: 0,
        matchId: match?.id || null,
        matchScore: match?.match_score ? Number(match.match_score) : null,
        last_message_timestamp:
          conversation.last_message_timestamp?.toISOString() ||
          conversation.updated_at.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/conversations error:", error);
    return NextResponse.json(
      { error: "Failed to create conversation" },
      { status: 500 }
    );
  }
}
