import { NextResponse } from "next/server";
import { prisma } from "@/lib/database";
import { auth, currentUser } from "@clerk/nextjs/server";

const MAX_DATA_URL_LENGTH = 2_000_000; // ~1.5MB image encoded as base64

function validateProfilePictureUrl(
  value: unknown
): { valid: true; url: string | null } | { valid: false; error: string } {
  if (value === null || value === "") {
    return { valid: true, url: null };
  }
  if (typeof value !== "string") {
    return { valid: false, error: "Invalid profile picture value" };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: true, url: null };
  }

  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(trimmed)) {
    if (trimmed.length > MAX_DATA_URL_LENGTH) {
      return {
        valid: false,
        error: "Image is too large. Please upload an image smaller than 1.5 MB.",
      };
    }
    return { valid: true, url: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { valid: true, url: trimmed };
    }
  } catch {
    // Fall through to invalid error
  }

  return {
    valid: false,
    error: "Profile picture must be an http(s) URL or a supported uploaded image (PNG, JPG, WebP, GIF).",
  };
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId: authUserId } = await auth();
    const { userId } = await params;

    if (!authUserId || authUserId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      bio,
      interests,
      occupation,
      social_media_link,
      gender,
      birth_date,
      profile_picture_url,
    } = body;

    let validatedAvatar: string | null | undefined = undefined;
    if (profile_picture_url !== undefined) {
      const check = validateProfilePictureUrl(profile_picture_url);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      validatedAvatar = check.url;
    }

    const clerkUser = await currentUser();
    const fallbackName =
      clerkUser?.fullName || clerkUser?.username || "New User";
    const fallbackEmail =
      clerkUser?.primaryEmailAddress?.emailAddress || null;

    const normalizedInterests = Array.isArray(interests)
      ? interests
          .map((item) => (typeof item === "string" ? item.trim() : ""))
          .filter(Boolean)
      : undefined;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (normalizedInterests !== undefined)
      updateData.interests = normalizedInterests;
    if (occupation !== undefined) updateData.occupation = occupation;
    if (social_media_link !== undefined)
      updateData.social_media_link = social_media_link;
    if (gender !== undefined) updateData.gender = gender || null;
    if (birth_date !== undefined)
      updateData.birth_date = birth_date ? new Date(birth_date) : null;
    if (validatedAvatar !== undefined)
      updateData.profile_picture_url = validatedAvatar;

    const updatedUser = await prisma.user.upsert({
      where: { id: userId },
      update: updateData,
      create: {
        id: userId,
        name: name || fallbackName,
        email: fallbackEmail,
        profile_picture_url:
          validatedAvatar !== undefined
            ? validatedAvatar
            : clerkUser?.imageUrl || null,
        bio: bio || "",
        interests: normalizedInterests || [],
        occupation: occupation || "",
        social_media_link: social_media_link || "",
        gender: gender || null,
        birth_date: birth_date ? new Date(birth_date) : null,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
