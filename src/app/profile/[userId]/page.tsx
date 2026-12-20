"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiUser,
  FiHash,
  FiLink,
  FiChevronLeft,
  FiMessageSquare,
  FiZap,
  FiRefreshCw,
  FiSend,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useIcebreakers } from "@/hooks/useIcebreakers";
import { toast, Toaster } from "sonner";
import AppNavbar from "@/components/shared/AppNavbar";

interface UserProfile {
  id: string;
  name: string;
  profile_picture_url?: string;
  bio?: string;
  occupation?: string;
  interests?: string[];
  social_media_link?: string;
  gender?: string;
  birth_date?: string;
}

interface ProfileStats {
  connectionsCount: number;
  routesCount: number;
  primaryRoute: { start: string; end: string } | null;
  matchScore: number | null;
}

export default function ViewProfilePage() {
  const { userId } = useParams() as { userId: string };
  const { user: currentUser, isLoaded: isUserLoaded } = useUser();
  const { recommendations, connect } = useRecommendations(currentUser?.id);
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const matchData = recommendations.find((r) => r.user.id === userId);
  const {
    suggestions: icebreakers,
    basedOn,
    isLoading: isIcebreakersLoading,
    error: icebreakersError,
    fetchIcebreakers,
  } = useIcebreakers({
    targetUserId: userId,
  });

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleConnect = async () => {
    if (!matchData) return;
    try {
      await connect(
        matchData.user.id,
        matchData.myRouteId,
        matchData.route.id,
        matchData.matchScore
      );
      toast.success(`Connection request sent to ${matchData.user.name}!`);
    } catch (err) {
      toast.error("Failed to send connection request");
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [res, statsRes] = await Promise.all([
          fetch(`/api/users/${userId}`),
          fetch(`/api/users/${userId}/stats`),
        ]);
        if (!res.ok) {
          if (res.status === 404) throw new Error("User not found");
          throw new Error("Failed to fetch profile");
        }
        const data = await res.json();
        setProfile(data);
        if (statsRes.ok) {
          setStats(await statsRes.json());
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  if (isLoading || !isUserLoaded) {
    return (
      <div className="min-h-screen metro-ambient-bg">
        <AppNavbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="h-10 w-10 animate-spin rounded-full border-3 border-amber-400/25 border-t-amber-400" />
            <p className="text-sm font-medium">Loading Profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen metro-ambient-bg text-slate-50">
        <AppNavbar />
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center p-6">
          <div className="metro-panel rounded-3xl p-10 text-center">
            <h2 className="mb-4 text-2xl font-bold">
              {error || "Profile not found"}
            </h2>
            <Link href="/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="relative min-h-screen metro-ambient-bg text-slate-50">
      <Toaster position="top-center" richColors />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45"
      />

      <AppNavbar />

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="group inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-amber-400"
          >
            <FiChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back
          </button>

          <h1 className="text-lg font-extrabold tracking-tight text-slate-50 sm:text-xl">
            {isOwnProfile ? "Your Profile" : "Commuter Profile"}
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[280px_1fr]">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="metro-panel relative overflow-hidden rounded-3xl p-6 text-center">
              <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    profile.profile_picture_url ||
                    `https://placehold.co/200x200/f59e0b/0b1120?text=${encodeURIComponent(profile.name.charAt(0))}`
                  }
                  alt={profile.name}
                  className="mx-auto h-36 w-36 rounded-2xl border-4 border-amber-400/25 object-cover shadow-xl shadow-black/40"
                />
                <div className="absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-full border-4 border-[#111a2e] bg-emerald-400" />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-slate-50">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-amber-400">
                {profile.occupation || "Metro Commuter"}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {profile.gender && (
                  <span className="rounded-full border border-slate-400/15 bg-[#0b1120]/70 px-3 py-1 text-xs font-medium text-slate-300">
                    {profile.gender}
                  </span>
                )}
                {profile.birth_date && (
                  <span className="rounded-full border border-slate-400/15 bg-[#0b1120]/70 px-3 py-1 text-xs font-medium text-slate-300">
                    {calculateAge(profile.birth_date)} years
                  </span>
                )}
              </div>
            </div>

            <div className="metro-panel space-y-4 rounded-3xl p-6">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                Stats
              </h3>
              {!isOwnProfile && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Match Rate</span>
                  <span className="font-mono font-bold text-amber-400">
                    {stats?.matchScore != null
                      ? `${stats.matchScore}%`
                      : matchData
                      ? `${Math.round(matchData.matchScore)}%`
                      : "—"}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Connections</span>
                <span className="font-mono font-bold text-blue-400">
                  {stats?.connectionsCount ?? 0}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Active Routes</span>
                <span className="font-mono font-bold text-emerald-400">
                  {stats?.routesCount ?? 0}
                </span>
              </div>
              {stats?.primaryRoute && (
                <div className="border-t border-slate-400/10 pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Primary Route
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-200">
                    {stats.primaryRoute.start} → {stats.primaryRoute.end}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="metro-panel rounded-3xl p-7">
              <h3 className="mb-3 flex items-center gap-2.5 text-lg font-bold text-slate-50">
                <FiUser className="text-amber-400" /> Bio
              </h3>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {profile.bio ||
                  "No bio provided yet. This commuter prefers to let their route do the talking!"}
              </p>
            </div>

            <div className="metro-panel rounded-3xl p-7">
              <h3 className="mb-5 flex items-center gap-2.5 text-lg font-bold text-slate-50">
                <FiHash className="text-emerald-400" /> Interests
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {profile.interests && profile.interests.length > 0 ? (
                  profile.interests.map((interest, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-200"
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <p className="text-sm italic text-slate-500">
                    No interests listed.
                  </p>
                )}
              </div>
            </div>

            {profile.social_media_link && (
              <div className="metro-panel rounded-3xl p-7">
                <h3 className="mb-3 flex items-center gap-2.5 text-lg font-bold text-slate-50">
                  <FiLink className="text-blue-400" /> Connect Outside
                </h3>
                <a
                  href={
                    profile.social_media_link.startsWith("http")
                      ? profile.social_media_link
                      : `https://${profile.social_media_link}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 underline decoration-blue-400/30 underline-offset-4 transition-colors hover:text-amber-400"
                >
                  <FiLink className="h-4 w-4" />
                  {profile.social_media_link.replace(/(^\w+:|^)\/\//, "")}
                </a>
              </div>
            )}

            {!isOwnProfile && (
              <div className="metro-panel relative overflow-hidden rounded-3xl p-7">
                <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent opacity-80" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-slate-50">
                      <FiZap className="text-amber-400" /> AI Icebreakers
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {profile.bio
                        ? `Tailored openers inspired by ${profile.name.split(" ")[0]}'s bio`
                        : `Smart openers based on ${profile.name.split(" ")[0]}'s profile`}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={fetchIcebreakers}
                    disabled={isIcebreakersLoading}
                    className="rounded-xl bg-amber-500 text-xs font-bold text-[#0b1120] hover:bg-amber-400"
                  >
                    {isIcebreakersLoading ? (
                      <>
                        <FiRefreshCw className="h-3.5 w-3.5 animate-spin" />
                        Generating...
                      </>
                    ) : icebreakers.length > 0 ? (
                      <>
                        <FiRefreshCw className="h-3.5 w-3.5" />
                        Refresh
                      </>
                    ) : (
                      <>
                        <FiZap className="h-3.5 w-3.5" />
                        Generate
                      </>
                    )}
                  </Button>
                </div>

                {basedOn.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {basedOn.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-amber-400/20 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {icebreakersError && (
                  <p className="mt-4 text-xs text-red-400">
                    {icebreakersError}
                  </p>
                )}

                {isIcebreakersLoading && (
                  <div className="mt-4 space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-12 w-full animate-pulse rounded-xl border border-slate-400/10 bg-[#0b1120]/70"
                      />
                    ))}
                  </div>
                )}

                {!isIcebreakersLoading && icebreakers.length > 0 && (
                  <div className="mt-4 space-y-2.5">
                    {icebreakers.map((idea, idx) => (
                      <Link
                        key={idx}
                        href={`/chat?userId=${profile.id}&draft=${encodeURIComponent(idea)}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-slate-400/15 bg-[#0b1120]/75 px-4 py-3 text-sm text-slate-200 transition-all hover:border-amber-400/40 hover:bg-[#111a2e] hover:text-white"
                      >
                        <span className="leading-snug">{idea}</span>
                        <FiSend className="h-4 w-4 shrink-0 text-amber-400 opacity-60 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {isOwnProfile ? (
                <Link href="/profile" className="flex-1">
                  <Button className="h-12 w-full rounded-xl metro-cta-gradient text-base font-bold text-[#0b1120] hover:brightness-110">
                    Edit My Profile
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    onClick={handleConnect}
                    disabled={!matchData}
                    className="h-12 flex-1 rounded-xl metro-cta-gradient text-base font-bold text-[#0b1120] hover:brightness-110"
                  >
                    <FiUser className="h-4 w-4" /> Connect
                  </Button>
                  <Link href={`/chat?userId=${profile.id}`} className="flex-1">
                    <Button
                      variant="outline"
                      className="h-12 w-full rounded-xl text-base font-semibold"
                    >
                      <FiMessageSquare className="h-4 w-4" /> Message
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
