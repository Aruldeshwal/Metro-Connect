import type { Match, Message, User } from "@prisma/client";

type MinimalUser = Pick<
  User,
  "id" | "name" | "bio" | "occupation" | "interests" | "gender"
>;

type MatchWithStations = Omit<Partial<Match>, "match_score"> & {
  match_score?: Match["match_score"] | number | null;
  overlapping_stations_count?: number;
  routeLabel?: string | null;
};

type PromptData = {
  currentUser: MinimalUser;
  targetUser: MinimalUser;
  match?: MatchWithStations | null;
  recentMessages?: Pick<Message, "sender_id" | "content">[];
};

export function getSharedInterests(
  currentUser: MinimalUser,
  targetUser: MinimalUser
): string[] {
  const mine = new Set(
    (currentUser.interests || []).map((i) => i.trim().toLowerCase()).filter(Boolean)
  );
  return (targetUser.interests || [])
    .map((i) => i.trim())
    .filter((i) => i && mine.has(i.toLowerCase()));
}

export function getIcebreakerSignals({
  currentUser,
  targetUser,
  match,
}: Omit<PromptData, "recentMessages">): string[] {
  const signals: string[] = [];
  if (targetUser.bio?.trim()) signals.push("Bio");
  if (getSharedInterests(currentUser, targetUser).length > 0) {
    signals.push("Shared Interests");
  } else if (targetUser.interests?.length > 0) {
    signals.push("Interests");
  }
  if (targetUser.occupation?.trim()) signals.push("Occupation");
  if (match && (match.overlapping_stations_count || 0) > 0) {
    signals.push("Shared Route");
  }
  if (signals.length === 0) signals.push("Metro Commute");
  return signals;
}

export function buildIcebreakerPrompt({
  currentUser,
  targetUser,
  match,
  recentMessages = [],
}: PromptData) {
  const sharedInterests = getSharedInterests(currentUser, targetUser);
  const firstName = targetUser.name.split(" ")[0] || targetUser.name;
  const targetBio = targetUser.bio?.trim() || "";
  const currentBio = currentUser.bio?.trim() || "";

  const conversationStage =
    recentMessages.length === 0
      ? "first message (no messages yet)"
      : recentMessages.length < 10
      ? "early conversation"
      : "ongoing conversation";

  const matchBlock = match
    ? `MATCH CONTEXT:
- Match Score: ${match.match_score ?? "N/A"}%
- Shared Stations Count: ${match.overlapping_stations_count ?? 0}${
        match.routeLabel ? `\n- Route: ${match.routeLabel}` : ""
      }`
    : `MATCH CONTEXT:
- Direct chat between metro commuters (no saved route match yet).`;

  const recentBlock =
    recentMessages.length > 0
      ? `\nRECENT MESSAGES (avoid repeating anything already said):\n${recentMessages
          .slice(0, 8)
          .map(
            (msg) =>
              `- ${msg.sender_id === currentUser.id ? "Me" : firstName}: ${msg.content}`
          )
          .join("\n")}`
      : "";

  return `
You are helping a metro commuter send a warm, genuinely curious first message to another rider on Line-A-Link (a social metro commute app).

PRIORITY #1: Ground your icebreakers in specific details from ${firstName}'s BIO whenever a bio is provided! Pick out concrete hobbies, vibes, humor, routines, work, favorite foods/music/books, or goals mentioned in the bio instead of writing generic greetings.

ABOUT ME (the sender):
- Name: ${currentUser.name}
- Bio: ${currentBio || "Not provided"}
- Occupation: ${currentUser.occupation || "Not provided"}
- Interests: ${(currentUser.interests || []).join(", ") || "Not provided"}

ABOUT ${firstName.toUpperCase()} (the person I'm messaging):
- Name: ${targetUser.name}
- Bio: "${targetBio || "Not provided"}"
- Occupation: ${targetUser.occupation || "Not provided"}
- Interests: ${(targetUser.interests || []).join(", ") || "Not provided"}

SHARED INTERESTS: ${sharedInterests.join(", ") || "None explicitly listed"}
${matchBlock}
STAGE: ${conversationStage}
${recentBlock}

RULES:
- Return EXACTLY 4 distinct icebreakers.
- ${
    targetBio
      ? `At least 2-3 icebreakers MUST directly reference a specific detail from ${firstName}'s bio.`
      : `Reference ${firstName}'s occupation, interests, or metro commute naturally.`
  }
- One icebreaker can lightly tie in the metro ride or shared route if relevant.
- Sound like a real, friendly person texting on the metro — warm, curious, conversational.
- Keep each under 18 words.
- No cringe, no cheesy pickup lines, no robotic phrasing, no hashtags, no emojis overload.
- Don't repeat anything from the recent messages.
- Return ONLY a valid JSON array of 4 strings. Example: ["opener 1", "opener 2", "opener 3", "opener 4"]
`.trim();
}

const STOP_WORDS = new Set([
  "about", "after", "again", "always", "around", "because", "being", "better",
  "could", "daily", "doing", "every", "first", "found", "from", "going", "great",
  "have", "hello", "here", "into", "just", "keep", "like", "little", "living",
  "looking", "love", "loving", "make", "making", "more", "most", "much", "need",
  "nice", "only", "other", "over", "people", "person", "place", "pretty", "really",
  "ride", "rider", "same", "some", "something", "still", "sure", "talk", "that",
  "their", "them", "then", "there", "these", "they", "thing", "things", "think",
  "this", "time", "trying", "very", "want", "well", "what", "when", "where",
  "which", "while", "with", "work", "working", "would", "yeah", "your", "metro",
  "commute", "commuter", "delhi",
]);

function extractBioKeyword(bio: string): string | null {
  const words = bio
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return words[0] || null;
}

export function buildLocalBioIcebreakers({
  currentUser,
  targetUser,
  match,
}: Omit<PromptData, "recentMessages">): string[] {
  const firstName = targetUser.name.split(" ")[0] || "there";
  const bio = targetUser.bio?.trim() || "";
  const shared = getSharedInterests(currentUser, targetUser);
  const targetInterests = (targetUser.interests || []).filter(Boolean);
  const occupation = targetUser.occupation?.trim();
  const ideas: string[] = [];

  if (bio) {
    const snippet =
      bio.length <= 42
        ? bio.replace(/[.!?]+$/, "")
        : `${bio.slice(0, 42).split(/\s+/).slice(0, -1).join(" ")}...`;
    const keyword = extractBioKeyword(bio);

    if (keyword) {
      ideas.push(
        `Hey ${firstName}! Caught "${keyword}" in your bio — how'd you get into that?`
      );
    }
    ideas.push(
      `Loved your bio ("${snippet}"). Best part of your week so far?`
    );
  }

  if (shared.length > 0) {
    ideas.push(
      `Looks like we're both into ${shared[0]} — any good recs to pass the ride?`
    );
  } else if (targetInterests.length > 0) {
    ideas.push(
      `I saw you're into ${targetInterests[0]}. Do you usually catch up on it during the metro?`
    );
  }

  if (occupation) {
    ideas.push(
      `How's life as a ${occupation} treating you? Always curious to hear people's commute stories.`
    );
  }

  if (match && (match.overlapping_stations_count || 0) > 0) {
    ideas.push(
      `Hey ${firstName}! We share ${match.overlapping_stations_count} stops — same train or just close timings?`
    );
  }

  ideas.push(
    `Hey ${firstName}! What's your go-to way to make the metro ride feel shorter?`
  );
  ideas.push(
    `Quick metro poll for you — music, podcast, or people-watching on the ride?`
  );

  // Deduplicate and return top 4
  return Array.from(new Set(ideas)).slice(0, 4);
}
