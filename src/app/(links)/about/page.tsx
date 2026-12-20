"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { FiHeart, FiArrowRight } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

const teamMembers = [
  {
    name: "Arul Deshwal",
    role: "Creator & Full-Stack Builder",
    avatar: "https://placehold.co/200x200/f59e0b/0b1120?text=AD",
  },
];

const AnimatedSection = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ type: "spring", stiffness: 70, damping: 18 }}
    >
      {children}
    </motion.div>
  );
};

const AboutPage = () => {
  return (
    <div className="relative min-h-screen overflow-x-hidden metro-ambient-bg text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45"
      />
      <Navbar />

      {/* Hero Section */}
      <div className="relative px-5 pt-36 pb-20 text-center sm:px-8 sm:pt-44 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 mx-auto max-w-4xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            About Line-A-Link
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-50 sm:text-6xl">
            Connecting the Dots of Your Daily Commute.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Line-A-Link was born from a simple observation: every day, thousands
            of commuters ride the exact same metro lines yet stay complete
            strangers. We set out to change that.
          </p>
        </motion.div>
      </div>

      <main className="relative z-10 mx-auto max-w-6xl space-y-20 px-5 pb-24 sm:px-8">
        {/* Story */}
        <AnimatedSection>
          <div className="metro-panel grid grid-cols-1 items-center gap-10 rounded-3xl p-8 md:grid-cols-2 md:p-12">
            <div>
              <div className="mb-4 h-1 w-12 rounded-full metro-line-accent" />
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-50">
                Our Story
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
                The idea for Line-A-Link sparked during a rainy, packed commute.
                Dozens of people heading in the exact same direction, staring at
                their screens in silence. What if we could link those parallel
                journeys? What if we turned dead commute time into an
                opportunity for real friendship, conversation, and community?
              </p>
            </div>
            <div className="flex justify-center">
              <div className="flex h-36 w-36 items-center justify-center rounded-3xl border border-amber-400/25 bg-amber-500/10 text-amber-400 shadow-xl shadow-amber-500/10">
                <FiHeart className="h-16 w-16" />
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Mission */}
        <AnimatedSection>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
              Our Mission
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              To seamlessly connect metro commuters on shared routes, fostering
              a friendly community built on trust, safety, and less boring
              rides.
            </p>
          </div>
        </AnimatedSection>

        {/* Creator */}
        <AnimatedSection>
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
              Meet the Creator
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-400">
              Line-A-Link is crafted with passion for everyday Delhi NCR riders.
            </p>
            <div className="mt-12 flex justify-center">
              {teamMembers.map((member) => (
                <div
                  key={member.name}
                  className="metro-panel rounded-3xl px-10 py-8 text-center"
                >
                  <Image
                    className="mx-auto h-28 w-28 rounded-full object-cover ring-4 ring-amber-400/30"
                    src={member.avatar}
                    alt={`Avatar of ${member.name}`}
                    width={112}
                    height={112}
                    unoptimized
                  />
                  <h3 className="mt-5 text-xl font-bold text-slate-50">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-amber-400">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection>
          <div className="metro-panel relative overflow-hidden rounded-3xl p-10 text-center sm:p-14">
            <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
              Ready to Join the Movement?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
              Set your route, find your link, and make your next commute feel
              half as long.
            </p>
            <div className="mt-8">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-xl metro-cta-gradient px-8 py-3.5 text-base font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 transition-all hover:brightness-110"
              >
                Get Started
                <FiArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
