import { prisma } from "@/lib/database";
import { buildSmartReplyPrompt } from "@/lib/ai/prompts/buildSmartReplyPrompt";
import { generateWithProvider } from "@/lib/ai/providers/fallback";
import { parseAIStringArray } from "@/lib/parsers/parseAIResponse";

function buildLocalSmartReplies(lastMessage?: string): string[] {
  const lower = (lastMessage || "").toLowerCase();
  if (lower.includes("station") || lower.includes("line") || lower.includes("board")) {
    return [
      "Sounds good! Which coach do you usually take?",
      "Perfect, I'll ping you when I reach the platform.",
      "Nice! What time do you usually get on?",
    ];
  }
  if (lower.includes("?")) {
    return [
      "Yeah definitely, how about you?",
      "Good question — usually depends on the day!",
      "Mostly! What's your take on it?",
    ];
  }
  return [
    "Haha true! How's your ride going so far?",
    "Same here — definitely makes the commute faster!",
    "Good to know! Any plans after you get off?",
  ];
}

export async function POST(req: Request) {
  try {
    const { currentUserId, targetUserId, conversationId } = await req.json();

    const currentUser = await prisma.user.findUnique({ where: { id: currentUserId } });
    const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
    const recentMessages = await prisma.message.findMany({
      where: { conversation_id: conversationId },
      orderBy: { timestamp: "desc" },
      take: 5,
    });

    if (!currentUser || !targetUser) {
      return Response.json({ error: "Users not found" }, { status: 404 });
    }

    const prompt = buildSmartReplyPrompt({
      currentUser,
      targetUser,
      recentMessages,
    });

    try {
      const { text, provider } = await generateWithProvider(prompt);
      const replies = parseAIStringArray(text, 3);
      if (replies.length > 0) {
        return Response.json({ replies, provider });
      }
    } catch (aiError) {
      console.warn(
        "AI smart reply providers unavailable, using fallback:",
        aiError instanceof Error ? aiError.message : aiError
      );
    }

    return Response.json({
      replies: buildLocalSmartReplies(recentMessages[0]?.content),
      provider: "fallback",
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to generate smart replies" },
      { status: 500 }
    );
  }
}
