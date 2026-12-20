"use client";

import GetStartedButton from "@/components/landing/GetStartedButton";
import HeaderText from "@/components/landing/HeaderText";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import Testimonials from "@/components/landing/Testimonials";
import Footer from "@/components/landing/Footer";
import DescriptionText from "@/components/landing/DescriptionText";
import AnimatedNetwork from "@/components/ui/AnimatedNetwork";
import Navbar from "@/components/landing/Navbar";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#0b1120] text-slate-50">
      {/* Unified Midnight Navy + Golden Hour Sunset + Transit Blue ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 metro-grid-bg opacity-60" />
        <div className="absolute -top-32 right-[-10%] h-[560px] w-[560px] rounded-full bg-amber-500/15 blur-[130px]" />
        <div className="absolute top-[30%] -left-40 h-[520px] w-[520px] rounded-full bg-blue-500/15 blur-[140px]" />
        <div className="absolute bottom-[10%] right-[15%] h-[420px] w-[420px] rounded-full bg-red-500/8 blur-[130px]" />
      </div>

      <Navbar />

      {/* HERO SECTION */}
      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col items-center justify-center gap-12 px-5 pb-20 pt-28 sm:px-8 md:flex-row lg:gap-16">
        <div className="z-20 flex w-full flex-col items-center space-y-7 text-center md:w-[55%] md:items-start md:text-left">
          <HeaderText />
          <DescriptionText />
          <GetStartedButton />

          {/* Social proof / Quick highlights */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 pt-2 text-sm text-slate-400 md:justify-start">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>Smart route overlap</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
              <span>Verified metro riders</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>AI icebreakers</span>
            </div>
          </div>
        </div>

        {/* Live Route Match Preview Card */}
        <div className="z-20 flex w-full items-center justify-center md:w-[45%]">
          <div className="relative w-full max-w-[520px] overflow-hidden rounded-3xl border border-slate-400/20 bg-[#111a2e]/85 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl">
            {/* Signature Red -> Amber -> Blue top bar */}
            <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />

            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                  Live Route Match
                </span>
              </div>
              <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                Active
              </span>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-slate-400/15 bg-[#0b1120]/90">
              <AnimatedNetwork height={360} />

              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-red-400/25 bg-[#111a2e]/90 px-3 py-2 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-red-500/30" />
                Sector 15
              </div>

              <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-blue-400/25 bg-[#111a2e]/90 px-3 py-2 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-blue-500/30" />
                Cyber Hub
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-slate-400/15 bg-[#0b1120]/70 px-3 py-2.5">
                <p className="font-mono text-base font-bold text-blue-400">18 min</p>
                <p className="text-xs text-slate-400">overlap</p>
              </div>
              <div className="rounded-xl border border-slate-400/15 bg-[#0b1120]/70 px-3 py-2.5">
                <p className="font-mono text-base font-bold text-amber-400">3 stops</p>
                <p className="text-xs text-slate-400">shared</p>
              </div>
              <div className="rounded-xl border border-slate-400/15 bg-[#0b1120]/70 px-3 py-2.5">
                <p className="font-mono text-base font-bold text-emerald-400">92%</p>
                <p className="text-xs text-slate-400">match</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 scroll-mt-20" id="about">
        <HowItWorks />
      </section>

      <section className="relative z-10 scroll-mt-20" id="features">
        <Features />
      </section>

      <section className="relative z-10 scroll-mt-20" id="testimonials">
        <Testimonials />
      </section>

      <section className="relative z-10" id="contact">
        <Footer />
      </section>
    </main>
  );
}
