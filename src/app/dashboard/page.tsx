"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { motion, Variants } from "framer-motion";
import {
  FiMapPin,
  FiMessageSquare,
  FiUser,
  FiUsers,
  FiTrendingUp,
  FiHeart,
  FiArrowRight,
  FiCompass,
  FiCheck,
  FiX,
} from "react-icons/fi";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRecommendations } from "@/hooks/useRecommendations";
import { toast, Toaster } from "sonner";
import AppNavbar from "@/components/shared/AppNavbar";

interface DashboardStatsResponse {
  profile: {
    name?: string | null;
    profile_picture_url?: string | null;
  } | null;
  profileStrength: number;
  primaryRoute: { start: string; end: string } | null;
  stats: {
    unreadMessages: number;
    activeLinks: number;
    pendingRequests: number;
    matchAccuracy: number;
  };
  activity: {
    id: string;
    text: string;
    timestamp: string;
    type: "message" | "match";
  }[];
}

interface MatchItem {
  id: string;
  status: string;
  matchScore: number;
  otherUser: {
    id: string;
    name: string;
    profile_picture_url?: string | null;
    occupation?: string | null;
  };
  otherRoute: {
    startStation: { name: string };
    endStation: { name: string };
  };
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
};

function formatTimeAgo(iso: string) {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const {
    recommendations,
    hasActiveRoutes,
    isLoading: recommendationsLoading,
    connect,
  } = useRecommendations(user?.id);

  const [dashboardData, setDashboardData] =
    useState<DashboardStatsResponse | null>(null);
  const [pendingMatches, setPendingMatches] = useState<MatchItem[]>([]);
  const [acceptedMatches, setAcceptedMatches] = useState<MatchItem[]>([]);
  const [rightTab, setRightTab] = useState<"discover" | "requests">("discover");

  const loadDashboard = useCallback(async () => {
    try {
      const [statsRes, matchesRes] = await Promise.all([
        fetch("/api/dashboard/stats", { cache: "no-store" }),
        fetch("/api/matches", { cache: "no-store" }),
      ]);
      if (statsRes.ok) {
        setDashboardData(await statsRes.json());
      }
      if (matchesRes.ok) {
        const m = await matchesRes.json();
        setPendingMatches(m.pending || []);
        setAcceptedMatches(m.accepted || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || !user) return;
    let cancelled = false;
    (async () => {
      try {
        const [statsRes, matchesRes] = await Promise.all([
          fetch("/api/dashboard/stats", { cache: "no-store" }),
          fetch("/api/matches", { cache: "no-store" }),
        ]);
        if (cancelled) return;
        if (statsRes.ok) {
          setDashboardData(await statsRes.json());
        }
        if (matchesRes.ok) {
          const m = await matchesRes.json();
          setPendingMatches(m.pending || []);
          setAcceptedMatches(m.accepted || []);
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, user]);

  const handleConnect = async (rec: {
    user: { id: string; name: string };
    myRouteId: string;
    route: { id: string };
    matchScore: number;
  }) => {
    try {
      await connect(rec.user.id, rec.myRouteId, rec.route.id, rec.matchScore);
      toast.success(`Connection request sent to ${rec.user.name}!`);
      loadDashboard();
    } catch {
      toast.error("Failed to send connection request");
    }
  };

  const handleUpdateMatch = async (
    matchId: string,
    status: "accepted" | "rejected",
    name: string
  ) => {
    try {
      const res = await fetch(`/api/matches/${matchId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(
        status === "accepted"
          ? `You're now connected with ${name}! Say hello in Chat.`
          : `Declined request from ${name}.`
      );
      loadDashboard();
    } catch {
      toast.error("Could not update connection request");
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center metro-ambient-bg">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-amber-400/25 border-t-amber-400" />
          <p className="text-sm font-medium">Loading your commute hub...</p>
        </div>
      </div>
    );
  }

  const displayAvatar =
    dashboardData?.profile?.profile_picture_url ||
    user?.imageUrl ||
    `https://placehold.co/120x120/f59e0b/0b1120?text=${(user?.fullName || "U").charAt(0)}`;
  const displayName =
    dashboardData?.profile?.name || user?.fullName || "Commuter";
  const profileStrength = dashboardData?.profileStrength ?? 0;

  return (
    <div className="relative min-h-screen metro-ambient-bg text-slate-50">
      <Toaster position="top-center" richColors />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45"
      />

      <AppNavbar />

      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[290px_1fr_350px] lg:px-8"
      >
        {/* LEFT COLUMN: PROFILE CARD */}
        <motion.aside
          variants={itemVariants}
          className="metro-panel h-fit rounded-3xl p-6 lg:sticky lg:top-24"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-50">Profile</h2>
              <p className="text-xs text-slate-400">Your commuter identity</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Active
            </span>
          </div>

          <div className="mt-7 text-center">
            <div className="relative mx-auto inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayAvatar}
                alt="profile"
                className="mx-auto h-24 w-24 rounded-full border-4 border-amber-400/35 object-cover shadow-lg shadow-amber-500/10"
              />
            </div>

            <h3 className="mt-4 text-xl font-bold text-slate-50">
              {displayName}
            </h3>
            <p className="mt-0.5 text-sm text-slate-400">Line-A-Link Rider</p>

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-xs font-medium text-slate-400">
                <span>Profile Strength</span>
                <span className="font-mono text-amber-400">
                  {profileStrength}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b1120]">
                <div
                  className="h-full rounded-full metro-line-accent transition-all duration-500"
                  style={{ width: `${profileStrength}%` }}
                />
              </div>
            </div>

            <Link href="/profile" className="mt-6 block">
              <Button className="h-10 w-full rounded-xl bg-amber-500 font-bold text-[#0b1120] hover:bg-amber-400">
                Edit Profile &amp; Photo
              </Button>
            </Link>
          </div>

          <div className="mt-7 space-y-3 border-t border-slate-400/10 pt-6">
            <Link
              href="/set-route"
              className="flex items-center gap-3.5 rounded-2xl border border-slate-400/10 bg-[#0b1120]/60 p-3.5 transition-colors hover:border-amber-400/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-400">
                <FiMapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Primary Route</p>
                <p className="truncate text-sm font-semibold text-slate-100">
                  {dashboardData?.primaryRoute
                    ? `${dashboardData.primaryRoute.start} → ${dashboardData.primaryRoute.end}`
                    : "Not set yet"}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-400/10 bg-[#0b1120]/60 p-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400">
                <FiUsers className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Connections</p>
                <p className="truncate text-sm font-semibold text-slate-100">
                  {dashboardData?.stats.activeLinks ?? 0} Active{" "}
                  {(dashboardData?.stats.activeLinks ?? 0) === 1
                    ? "Link"
                    : "Links"}
                </p>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* CENTER COLUMN */}
        <motion.section variants={itemVariants} className="min-w-0 space-y-6">
          <div className="metro-panel relative overflow-hidden rounded-3xl p-7 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
                  Commute Hub
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
                  Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
                </h1>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Track your shared metro routes, accept incoming connections,
                  and message riders heading your way.
                </p>
              </div>

              <Link href="/set-route">
                <Button className="h-11 rounded-xl metro-cta-gradient px-5 font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 hover:brightness-110">
                  <FiCompass className="h-4 w-4" />
                  Explore Routes
                </Button>
              </Link>
            </div>
          </div>

          {/* KPI Stat Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              href="/chat"
              className="group rounded-2xl border border-blue-400/20 bg-[#111a2e]/85 p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/45"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                <FiMessageSquare className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-3xl font-extrabold text-slate-50">
                {dashboardData?.stats.unreadMessages ?? 0}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400 transition-colors group-hover:text-blue-300">
                Unread Messages
              </p>
            </Link>

            <div className="rounded-2xl border border-amber-400/20 bg-[#111a2e]/85 p-5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/45">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                <FiTrendingUp className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-3xl font-extrabold text-slate-50">
                {dashboardData?.stats.matchAccuracy
                  ? `${dashboardData.stats.matchAccuracy}%`
                  : "—"}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Avg Match Score
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRightTab("requests")}
              className="rounded-2xl border border-emerald-400/20 bg-[#111a2e]/85 p-5 text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/45"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <FiHeart className="h-5 w-5" />
              </div>
              <p className="mt-4 font-mono text-3xl font-extrabold text-slate-50">
                {dashboardData?.stats.pendingRequests ?? 0}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Pending Requests
              </p>
            </button>
          </div>

          {/* Activity Feed */}
          <div className="metro-panel rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-50">
                  Activity Feed
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Your latest commuter interactions
                </p>
              </div>
              <span className="h-2 w-2 rounded-full bg-amber-400" />
            </div>

            <div className="mt-6 space-y-3">
              {dashboardData && dashboardData.activity.length > 0 ? (
                dashboardData.activity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-400/10 bg-[#0b1120]/65 p-4 transition-colors hover:border-slate-400/25 hover:bg-[#0b1120]"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          item.type === "message"
                            ? "bg-blue-500/15 text-blue-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {item.type === "message" ? (
                          <FiMessageSquare className="h-4 w-4" />
                        ) : (
                          <FiUser className="h-4 w-4" />
                        )}
                      </div>
                      <p className="truncate text-sm font-medium text-slate-200">
                        {item.text}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-slate-500">
                      {formatTimeAgo(item.timestamp)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-slate-400/10 bg-[#0b1120]/50 p-6 text-center text-sm text-slate-400">
                  No recent activity yet. Set your route and connect with riders
                  to see updates here!
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* RIGHT COLUMN: DISCOVER & CONNECTIONS */}
        <motion.aside
          variants={itemVariants}
          className="metro-panel h-fit rounded-3xl p-6 lg:sticky lg:top-24"
        >
          {/* Toggle Tabs */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-400/15 bg-[#0b1120]/70 p-1">
            <button
              type="button"
              onClick={() => setRightTab("discover")}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                rightTab === "discover"
                  ? "bg-amber-500 text-[#0b1120]"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              Find Match
            </button>
            <button
              type="button"
              onClick={() => setRightTab("requests")}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                rightTab === "requests"
                  ? "bg-amber-500 text-[#0b1120]"
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              Connections
              {pendingMatches.length > 0 && (
                <span className="ml-1.5 rounded-full bg-[#0b1120]/25 px-1.5 py-0.5 font-mono text-[10px]">
                  {pendingMatches.length}
                </span>
              )}
            </button>
          </div>

          {rightTab === "discover" ? (
            <div className="custom-scrollbar max-h-[520px] space-y-4 overflow-y-auto pr-1">
              {recommendationsLoading && (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-32 w-full animate-pulse rounded-2xl border border-slate-400/10 bg-[#0b1120]/70"
                    />
                  ))}
                </div>
              )}

              {!recommendationsLoading && !hasActiveRoutes && (
                <div className="px-3 py-10 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
                    <FiMapPin className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-50">
                    No Routes Set Yet
                  </h3>
                  <p className="mt-2 mb-6 text-sm text-slate-400">
                    Pin your daily metro route to start discovering riders
                    heading your way.
                  </p>
                  <Link href="/set-route" className="block">
                    <Button className="h-11 w-full rounded-xl metro-cta-gradient font-bold text-[#0b1120] hover:brightness-110">
                      Set My Daily Route
                      <FiArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}

              {!recommendationsLoading &&
                hasActiveRoutes &&
                recommendations.length === 0 && (
                  <div className="px-3 py-10 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-400">
                      <FiUsers className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-50">
                      Searching for Matches
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      We&apos;ve saved your route! We&apos;ll show riders here
                      as soon as someone with a similar path joins.
                    </p>
                  </div>
                )}

              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="group rounded-2xl border border-slate-400/15 bg-[#0b1120]/70 p-4 transition-all duration-200 hover:border-amber-400/35 hover:bg-[#0e1629]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          rec.user.profile_picture_url ||
                          `https://placehold.co/100x100/f59e0b/0b1120?text=${encodeURIComponent(rec.user.name.charAt(0))}`
                        }
                        alt={rec.user.name}
                        className="h-13 w-13 rounded-full border-2 border-slate-400/20 object-cover transition-colors group-hover:border-amber-400/60"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-bold text-slate-50">
                        {rec.user.name}
                      </h3>
                      <p className="truncate text-xs text-slate-400">
                        {rec.route.startStation.name}
                      </p>
                    </div>

                    <div className="shrink-0 text-center">
                      <div className="relative inline-flex items-center justify-center">
                        <svg className="h-12 w-12 -rotate-90 transform">
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            fill="transparent"
                            className="text-slate-700/70"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeLinecap="round"
                            strokeDasharray={125.6}
                            strokeDashoffset={
                              125.6 - (125.6 * rec.matchScore) / 100
                            }
                            className="text-amber-400 transition-all duration-700"
                          />
                        </svg>
                        <span className="absolute font-mono text-[10px] font-bold text-slate-100">
                          {Math.round(rec.matchScore)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={() => handleConnect(rec)}
                      className="h-9 flex-1 rounded-xl bg-amber-500 text-xs font-bold text-[#0b1120] hover:bg-amber-400"
                    >
                      Connect
                    </Button>
                    <Link
                      href={`/chat?userId=${rec.user.id}`}
                      className="flex-1"
                    >
                      <Button
                        variant="outline"
                        className="h-9 w-full rounded-xl border-slate-400/20 bg-transparent text-xs font-semibold text-slate-200 hover:border-blue-400/40 hover:bg-blue-500/10"
                      >
                        Message
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="custom-scrollbar max-h-[520px] space-y-5 overflow-y-auto pr-1">
              {/* Pending */}
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-amber-400">
                  Pending ({pendingMatches.length})
                </h3>
                {pendingMatches.length === 0 ? (
                  <p className="rounded-xl border border-slate-400/10 bg-[#0b1120]/50 p-4 text-center text-xs text-slate-400">
                    No pending connection requests.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingMatches.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-amber-400/20 bg-[#0b1120]/70 p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              m.otherUser.profile_picture_url ||
                              `https://placehold.co/100x100/f59e0b/0b1120?text=${encodeURIComponent(m.otherUser.name.charAt(0))}`
                            }
                            alt={m.otherUser.name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-slate-100">
                              {m.otherUser.name}
                            </p>
                            <p className="truncate text-[11px] text-slate-400">
                              {m.otherRoute.startStation.name} →{" "}
                              {m.otherRoute.endStation.name}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              handleUpdateMatch(
                                m.id,
                                "accepted",
                                m.otherUser.name
                              )
                            }
                            className="h-8 flex-1 rounded-lg bg-emerald-500 text-xs font-bold text-[#0b1120] hover:bg-emerald-400"
                          >
                            <FiCheck className="h-3.5 w-3.5" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleUpdateMatch(
                                m.id,
                                "rejected",
                                m.otherUser.name
                              )
                            }
                            className="h-8 flex-1 rounded-lg text-xs"
                          >
                            <FiX className="h-3.5 w-3.5" />
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Accepted */}
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-blue-400">
                  Connected ({acceptedMatches.length})
                </h3>
                {acceptedMatches.length === 0 ? (
                  <p className="rounded-xl border border-slate-400/10 bg-[#0b1120]/50 p-4 text-center text-xs text-slate-400">
                    Accept a request to start chatting!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {acceptedMatches.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-400/15 bg-[#0b1120]/70 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              m.otherUser.profile_picture_url ||
                              `https://placehold.co/100x100/3b82f6/ffffff?text=${encodeURIComponent(m.otherUser.name.charAt(0))}`
                            }
                            alt={m.otherUser.name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                          <p className="truncate text-sm font-semibold text-slate-100">
                            {m.otherUser.name}
                          </p>
                        </div>
                        <Link href={`/chat?userId=${m.otherUser.id}`}>
                          <Button
                            size="sm"
                            className="h-8 rounded-lg bg-blue-500 px-3 text-xs font-bold text-white hover:bg-blue-400"
                          >
                            Chat
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <Link href="/set-route" className="mt-6 block">
            <Button
              variant="secondary"
              className="h-11 w-full rounded-xl border border-slate-400/15 bg-[#17223b] font-semibold text-slate-100 hover:border-amber-400/40 hover:bg-[#1e2d4d]"
            >
              Update Route for More Matches
            </Button>
          </Link>
        </motion.aside>
      </motion.main>
    </div>
  );
}
