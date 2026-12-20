"use client";

import { motion, useInView, Variants } from "framer-motion";
import { useRef } from "react";
import { FiMap, FiUsers, FiMessageSquare } from "react-icons/fi";

const steps = [
  {
    number: "01",
    icon: <FiMap className="h-6 w-6" />,
    accent: "text-red-400 bg-red-500/10 ring-red-500/25",
    line: "bg-red-500",
    title: "Set your route",
    description:
      "Pick your boarding and destination stations along with your usual travel time. We map your exact metro path automatically.",
  },
  {
    number: "02",
    icon: <FiUsers className="h-6 w-6" />,
    accent: "text-amber-400 bg-amber-500/10 ring-amber-500/25",
    line: "bg-amber-400",
    title: "Match with riders",
    description:
      "Our overlap algorithm finds verified commuters sharing your stations and schedule, ranked by route compatibility.",
  },
  {
    number: "03",
    icon: <FiMessageSquare className="h-6 w-6" />,
    accent: "text-blue-400 bg-blue-500/10 ring-blue-500/25",
    line: "bg-blue-500",
    title: "Chat & break the ice",
    description:
      "Message in real time with smart AI icebreakers so starting a conversation feels natural, friendly, and never awkward.",
  },
];

const HowItWorks = () => {
  const titleRef = useRef(null);
  const isTitleInView = useInView(titleRef, { once: true, margin: "-80px" });

  const cardsRef = useRef(null);
  const areCardsInView = useInView(cardsRef, { once: true, margin: "-80px" });

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.16 },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 18 },
    },
  };

  return (
    <section id="how-it-works" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={isTitleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-400/20 bg-[#111a2e]/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            Three Easy Stops
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
            How It Works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Go from solo headphones to good conversation in under two minutes.
          </p>
        </motion.div>

        <motion.div
          ref={cardsRef}
          variants={containerVariants}
          initial="hidden"
          animate={areCardsInView ? "visible" : "hidden"}
          className="relative mt-16 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8"
        >
          {/* Horizontal transit line connecting the 3 stops on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[52px] left-[16%] right-[16%] hidden h-[2px] metro-line-accent opacity-35 md:block"
          />

          {steps.map((step) => (
            <motion.div
              key={step.number}
              variants={cardVariants}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-400/15 bg-[#111a2e]/80 p-8 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/35 hover:bg-[#152038]"
            >
              <div className="mb-6 flex items-center justify-between">
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-inset ${step.accent}`}
                >
                  {step.icon}
                </div>
                <span className="font-mono text-xs font-bold tracking-widest text-slate-500">
                  STOP {step.number}
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-50">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                {step.description}
              </p>

              <div
                aria-hidden="true"
                className={`mt-8 h-1 w-10 rounded-full opacity-60 transition-all duration-300 group-hover:w-20 group-hover:opacity-100 ${step.line}`}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
