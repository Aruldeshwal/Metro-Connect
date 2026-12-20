"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion } from "framer-motion";
import { FiUser, FiBriefcase, FiLink, FiArrowRight, FiCheck } from "react-icons/fi";
import Image from "next/image";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Gender = "Male" | "Female" | "Non-binary" | "Prefer not to say" | "";
type FormData = {
  name: string;
  bio: string;
  occupation: string;
  birthDate: string;
  gender: Gender;
  interests: string;
  socialMediaLink: string;
};

const stepMeta = [
  { id: 1, label: "Identity", icon: FiUser },
  { id: 2, label: "About You", icon: FiBriefcase },
  { id: 3, label: "Connectivity", icon: FiLink },
];

interface UserDetailsFormProps {
  initialName: string;
  userId: string;
}

function UserDetailsForm({ initialName, userId }: UserDetailsFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    name: initialName,
    bio: "",
    occupation: "",
    birthDate: "",
    gender: "",
    interests: "",
    socialMediaLink: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleGenderChange = (value: Gender) => {
    setFormData((prev) => ({ ...prev, gender: value }));
  };

  const handleFinalSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim() || !formData.gender) {
      setError(
        "Please ensure all required fields (Display Name and Gender) are filled out before submitting."
      );
      return;
    }

    setIsLoading(true);

    try {
      const finalData = {
        name: formData.name,
        bio: formData.bio || null,
        interests: formData.interests
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        social_media_link: formData.socialMediaLink || null,
        occupation: formData.occupation || null,
        birth_date: formData.birthDate
          ? new Date(formData.birthDate).toISOString()
          : null,
        gender: formData.gender,
      };

      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update profile.");
      }

      router.push("/set-route");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const goToStep = (step: number, selector: string) => {
    setCurrentStep(step);
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden metro-ambient-bg px-4 py-10 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45" />

      <div className="relative z-10 mx-auto max-w-3xl">
        {/* Top brand header */}
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-slate-400/20 bg-[#111a2e]">
              <Image
                src="/images/logo/Line-A-Link.png"
                alt="Line-A-Link"
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <span className="text-lg font-extrabold text-slate-50">
              Line<span className="text-amber-400">-A-</span>Link
            </span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
            Complete Your Profile
          </h1>
          <p className="mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
            Three quick stops so fellow commuters can get to know you and our AI
            can suggest better icebreakers.
          </p>

          {/* Metro-style horizontal stop progress indicator */}
          <div className="mt-8 flex w-full max-w-md items-center justify-between">
            {stepMeta.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() =>
                      goToStep(
                        step.id,
                        step.id === 1
                          ? "#identity"
                          : step.id === 2
                          ? "#personal"
                          : "#connectivity"
                      )
                    }
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                        isCompleted
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : isActive
                          ? "border-amber-400 bg-amber-500 text-[#0b1120] shadow-lg shadow-amber-500/25"
                          : "border-slate-600 bg-[#111a2e] text-slate-400 group-hover:border-slate-400"
                      }`}
                    >
                      {isCompleted ? <FiCheck className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        isActive ? "text-amber-400" : isCompleted ? "text-emerald-300" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                  {index < stepMeta.length - 1 && (
                    <div className="relative -mt-6 h-0.5 flex-1 mx-2 overflow-hidden rounded-full bg-slate-700/80">
                      <motion.div
                        className="h-full origin-left metro-line-accent"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: currentStep > step.id ? 1 : 0 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Form Cards */}
        <form onSubmit={handleFinalSubmit} className="space-y-6 pb-16">
          {/* Step 1: Identity */}
          <motion.section
            id="identity"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="metro-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-red-500/80" />
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/12 text-red-400 ring-1 ring-inset ring-red-500/25">
                <FiUser className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-50">Your Identity</h2>
                <p className="text-xs text-slate-400">Stop 1 of 3 — How others see you</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-slate-300">
                  Display Name <span className="text-amber-400">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your name"
                  className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-sm font-medium text-slate-300">
                  Short Bio <span className="text-slate-500">(Optional)</span>
                </Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Share a quick intro — favorite playlist, morning coffee order, or what makes your commute better..."
                  rows={4}
                  className="resize-none rounded-xl border-slate-400/20 bg-[#0b1120]/80 p-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  onClick={() => goToStep(2, "#personal")}
                  variant="secondary"
                  className="h-11 rounded-xl px-6 font-semibold"
                >
                  Next Stop
                  <FiArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.section>

          {/* Step 2: Personal & Professional */}
          <motion.section
            id="personal"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="metro-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-amber-400/90" />
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/12 text-amber-400 ring-1 ring-inset ring-amber-500/25">
                <FiBriefcase className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-50">
                  Personal &amp; Professional
                </h2>
                <p className="text-xs text-slate-400">
                  Stop 2 of 3 — A little context for better matches
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="occupation" className="text-sm font-medium text-slate-300">
                  Occupation <span className="text-slate-500">(Optional)</span>
                </Label>
                <Input
                  id="occupation"
                  type="text"
                  value={formData.occupation}
                  onChange={handleChange}
                  placeholder="Engineer, Designer, Student, Writer..."
                  className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="birthDate" className="text-sm font-medium text-slate-300">
                  Birth Date <span className="text-slate-500">(Optional)</span>
                </Label>
                <Input
                  id="birthDate"
                  type="date"
                  value={formData.birthDate}
                  onChange={handleChange}
                  className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" className="text-sm font-medium text-slate-300">
                  Gender <span className="text-amber-400">*</span>
                </Label>
                <Select onValueChange={handleGenderChange} value={formData.gender} required>
                  <SelectTrigger
                    id="gender"
                    className="h-12 w-full rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 focus:border-amber-400 focus:ring-amber-400/30"
                  >
                    <SelectValue placeholder="Select gender..." />
                  </SelectTrigger>
                  <SelectContent className="border-slate-400/20 bg-[#111a2e] text-slate-100">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Non-binary">Non-binary</SelectItem>
                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                onClick={() => goToStep(3, "#connectivity")}
                variant="secondary"
                className="h-11 rounded-xl px-6 font-semibold"
              >
                Next Stop
                <FiArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </motion.section>

          {/* Step 3: Connectivity */}
          <motion.section
            id="connectivity"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="metro-panel relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-blue-500/90" />
            <div className="mb-6 flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-500/25">
                <FiLink className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-50">Connectivity</h2>
                <p className="text-xs text-slate-400">
                  Stop 3 of 3 — Interests &amp; social links
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="interests" className="text-sm font-medium text-slate-300">
                  Interests <span className="text-slate-500">(Comma-separated, optional)</span>
                </Label>
                <Input
                  id="interests"
                  type="text"
                  value={formData.interests}
                  onChange={handleChange}
                  placeholder="e.g., hiking, coding, jazz music, coffee"
                  className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialMediaLink" className="text-sm font-medium text-slate-300">
                  Social Media Link <span className="text-slate-500">(Optional)</span>
                </Label>
                <Input
                  id="socialMediaLink"
                  type="url"
                  value={formData.socialMediaLink}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/yourprofile"
                  className="h-12 rounded-xl border-slate-400/20 bg-[#0b1120]/80 px-4 text-slate-50 placeholder:text-slate-500 focus-visible:border-amber-400 focus-visible:ring-amber-400/30"
                />
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="mt-8 border-t border-slate-400/10 pt-6">
              <Button
                type="submit"
                disabled={isLoading}
                className="h-13 w-full rounded-xl metro-cta-gradient text-base font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 transition-all hover:brightness-110 active:scale-[0.99]"
              >
                {isLoading ? "Saving Profile..." : "Complete Profile & Set Route"}
                {!isLoading && <FiArrowRight className="h-5 w-5" />}
              </Button>
            </div>
          </motion.section>
        </form>
      </div>
    </div>
  );
}

export default function UserDetailsFormPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center metro-ambient-bg">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-amber-400/25 border-t-amber-400" />
          <p className="text-sm font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center metro-ambient-bg">
        <p className="text-slate-300">Please sign in to continue.</p>
      </div>
    );
  }

  return (
    <UserDetailsForm
      initialName={user.fullName || user.username || ""}
      userId={user.id}
    />
  );
}
