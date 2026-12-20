"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiUser,
  FiBriefcase,
  FiHash,
  FiLink,
  FiChevronLeft,
  FiSave,
  FiInfo,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast, Toaster } from "sonner";
import Link from "next/link";
import AppNavbar from "@/components/shared/AppNavbar";
import AvatarUploader from "@/components/shared/AvatarUploader";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    occupation: "",
    interests: "",
    social_media_link: "",
    gender: "",
    profile_picture_url: "" as string,
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isLoaded && user) {
      const fetchProfile = async () => {
        try {
          const res = await fetch(`/api/users/${user.id}`);
          if (res.ok) {
            const data = await res.json();
            setFormData({
              name: data.name || user.fullName || "",
              bio: data.bio || "",
              occupation: data.occupation || "",
              interests: Array.isArray(data.interests)
                ? data.interests.join(", ")
                : "",
              social_media_link: data.social_media_link || "",
              gender: data.gender || "",
              profile_picture_url: data.profile_picture_url || "",
            });
          } else {
            setFormData((prev) => ({
              ...prev,
              name: user.fullName || "",
            }));
          }
        } catch (err) {
          console.error("Error fetching profile:", err);
        }
      };
      fetchProfile();
    }
  }, [isLoaded, user]);

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const interestsArray = formData.interests
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i !== "");

      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          bio: formData.bio,
          occupation: formData.occupation,
          social_media_link: formData.social_media_link,
          gender: formData.gender,
          interests: interestsArray,
          profile_picture_url: formData.profile_picture_url || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Update failed");
      }

      toast.success("Profile updated successfully!");
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded) return null;

  const fallbackAvatar =
    user?.imageUrl ||
    `https://placehold.co/160x160/f59e0b/0b1120?text=${(user?.fullName || "U").charAt(0)}`;

  return (
    <div className="relative min-h-screen metro-ambient-bg text-slate-50">
      <Toaster position="top-center" richColors />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45"
      />

      <AppNavbar />

      <main className="relative z-10 mx-auto max-w-2xl px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-amber-400"
          >
            <FiChevronLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-50 sm:text-2xl">
            Commuter Identity
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="metro-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 space-y-8"
        >
          <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />

          {/* Custom PFP Uploader + Header */}
          <div className="space-y-5 border-b border-slate-400/15 pb-7">
            <AvatarUploader
              currentAvatarUrl={formData.profile_picture_url}
              fallbackAvatarUrl={fallbackAvatar}
              onChange={(url) =>
                setFormData((prev) => ({
                  ...prev,
                  profile_picture_url: url || "",
                }))
              }
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-50">
                  {formData.name || user?.fullName}
                </h2>
                <p className="truncate text-xs text-slate-400">
                  {user?.primaryEmailAddress?.emailAddress}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Verified Commuter
              </div>
            </div>
          </div>

          <div className="grid gap-5">
            {/* Display Name */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <FiUser className="text-amber-400" /> Public Name
              </Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="How others see you..."
                className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
              />
            </div>

            {/* Occupation */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <FiBriefcase className="text-blue-400" /> Occupation
              </Label>
              <Input
                value={formData.occupation}
                onChange={(e) =>
                  setFormData({ ...formData, occupation: e.target.value })
                }
                placeholder="Software Engineer, Designer, Student..."
                className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
              />
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <FiInfo className="text-orange-400" /> Bio
              </Label>
              <Textarea
                value={formData.bio}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
                placeholder="Tell other commuters a bit about yourself..."
                className="min-h-[120px] resize-none rounded-xl border-slate-400/20 bg-[#0b1120]/80 p-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
              />
              <p className="text-xs text-slate-500">
                Used by our AI to generate personalized conversation starters.
              </p>
            </div>

            {/* Interests */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <FiHash className="text-emerald-400" /> Interests (Comma
                separated)
              </Label>
              <Input
                value={formData.interests}
                onChange={(e) =>
                  setFormData({ ...formData, interests: e.target.value })
                }
                placeholder="Gaming, Coffee, Tech, Reading..."
                className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
              />
            </div>

            {/* Social Link */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <FiLink className="text-blue-400" /> Social Link (Optional)
              </Label>
              <Input
                value={formData.social_media_link}
                onChange={(e) =>
                  setFormData({ ...formData, social_media_link: e.target.value })
                }
                placeholder="LinkedIn or Instagram profile..."
                className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
              />
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="h-13 w-full rounded-xl metro-cta-gradient text-base font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 transition-all hover:brightness-110 active:scale-[0.99]"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#0b1120]/30 border-t-[#0b1120]" />
                Syncing Profile...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <FiSave className="h-4 w-4" /> Save Identity
              </span>
            )}
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
