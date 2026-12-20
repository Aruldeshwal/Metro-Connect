"use client";

import { SignIn } from "@clerk/nextjs";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#0b1120] md:flex-row">
      {/* Left: Auth Form */}
      <div className="relative flex w-full flex-col justify-between p-6 sm:p-10 md:w-1/2">
        {/* Ambient background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 md:absolute"
        >
          <div className="absolute inset-0 metro-grid-bg opacity-40" />
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-500/12 blur-[100px]" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-amber-500/10 blur-[100px]" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-300 transition-colors hover:text-amber-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back home</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-slate-400/20 bg-[#111a2e]">
              <Image
                src="/images/logo/Line-A-Link.png"
                alt="Line-A-Link"
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <span className="text-base font-extrabold text-slate-50">
              Line<span className="text-amber-400">-A-</span>Link
            </span>
          </Link>
        </div>

        <div className="relative z-10 my-10 flex flex-1 items-center justify-center">
          <SignIn signUpUrl="/signup" fallbackRedirectUrl="/dashboard" />
        </div>

        <p className="relative z-10 text-center text-xs text-slate-500">
          Your network, one station at a time.
        </p>
      </div>

      {/* Right: Delhi Metro Sunset Hero Panel */}
      <div
        className="relative hidden min-h-screen overflow-hidden bg-cover bg-center md:flex md:w-1/2 md:flex-col md:justify-end"
        style={{ backgroundImage: 'url("/images/login/metrosunset.png")' }}
      >
        <div className="absolute inset-0 bg-linear-to-t from-[#0b1120] via-[#0b1120]/55 to-[#0b1120]/25" />
        <div className="absolute inset-y-0 left-0 w-24 bg-linear-to-r from-[#0b1120] to-transparent" />

        <div className="relative z-10 p-12 lg:p-16">
          <div className="mb-5 h-1 w-16 rounded-full metro-line-accent" />
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
            Your Metro Community
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-white lg:text-5xl">
            Connect on the Go.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-200">
            Find and connect with fellow commuters on similar DMRC routes — turn
            your daily ride into something worth looking forward to.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold">
            <span className="rounded-full border border-amber-400/30 bg-[#0b1120]/70 px-3.5 py-1.5 text-amber-200 backdrop-blur-md">
              Route Overlap Matching
            </span>
            <span className="rounded-full border border-blue-400/30 bg-[#0b1120]/70 px-3.5 py-1.5 text-blue-200 backdrop-blur-md">
              AI Icebreakers
            </span>
            <span className="rounded-full border border-emerald-400/30 bg-[#0b1120]/70 px-3.5 py-1.5 text-emerald-200 backdrop-blur-md">
              Real-Time Chat
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
