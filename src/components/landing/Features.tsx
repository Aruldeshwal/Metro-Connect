"use client";

import { motion, useInView, Variants } from "framer-motion";
import { useRef } from "react";
import { FiShare2, FiUser, FiMessageSquare, FiCpu } from "react-icons/fi";

const features = [
  {
    icon: <FiShare2 className="h-6 w-6" />,
    accent: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
    hoverBorder: "hover:border-amber-400/40",
    title: "Real-Time Route Matching",
    description:
      "Smart graph overlap scans shared stations and commute schedules to connect you with riders traveling your exact line.",
  },
  {
    icon: <FiUser className="h-6 w-6" />,
    accent: "bg-blue-500/10 text-blue-400 ring-blue-500/25",
    hoverBorder: "hover:border-blue-400/40",
    title: "Commuter Identity",
    description:
      "Build a friendly profile with your interests, occupation, and vibe so fellow riders know who they're connecting with.",
  },
  {
    icon: <FiMessageSquare className="h-6 w-6" />,
    accent: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/25",
    hoverBorder: "hover:border-emerald-400/40",
    title: "Live In-App Chat",
    description:
      "Coordinate which coach to board or say hello right inside our real-time messaging space without sharing personal numbers.",
  },
  {
    icon: <FiCpu className="h-6 w-6" />,
    accent: "bg-orange-500/10 text-orange-400 ring-orange-500/25",
    hoverBorder: "hover:border-orange-400/40",
    title: "AI Icebreakers & Replies",
    description:
      "Never stare at a blank chat box. Get tailored openers and smart replies inspired by your shared route and interests.",
  },
];

const Features = () => {
  const titleRef = useRef(null);
  const gridRef = useRef(null);

  const titleInView = useInView(titleRef, { once: true, margin: "-80px" });
  const gridInView = useInView(gridRef, { once: true, margin: "-80px" });

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.12 },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut" },
    },
  };

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-400/20 bg-[#111a2e]/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            Built For Daily Riders
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
            Core Features
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Everything you need to turn a long metro ride into the best part of your day.
          </p>
        </motion.div>

        <motion.div
          ref={gridRef}
          variants={containerVariants}
          initial="hidden"
          animate={gridInView ? "visible" : "hidden"}
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              className={`group flex flex-col gap-5 rounded-2xl border border-slate-400/15 bg-[#111a2e]/80 p-8 backdrop-blur-md transition-all duration-300 hover:bg-[#152038] sm:flex-row sm:items-start ${feature.hoverBorder}`}
            >
              <div
                className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${feature.accent}`}
              >
                {feature.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-50">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400 sm:text-base">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
