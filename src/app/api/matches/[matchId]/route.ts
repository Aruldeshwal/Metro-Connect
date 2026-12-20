import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/database";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { matchId } = await params;
    const { status } = await req.json();

    if (status !== "accepted" && status !== "rejected") {
      return NextResponse.json(
        { error: "Status must be 'accepted' or 'rejected'" },
        { status: 400 }
      );
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    if (match.user1_id !== userId && match.user2_id !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.match.update({
      where: { id: matchId },
      data: { status },
    });

    let conversationId: string | null = null;
    if (status === "accepted") {
      const [p1, p2] = [match.user1_id, match.user2_id].sort();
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
      conversationId = conversation.id;
    }

    return NextResponse.json({ match: updated, conversationId });
  } catch (error) {
    console.error("PATCH /api/matches/[matchId] error:", error);
    return NextResponse.json(
      { error: "Failed to update match" },
      { status: 500 }
    );
  }
}
