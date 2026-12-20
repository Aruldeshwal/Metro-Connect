"use client";

import { motion, useInView, Variants } from "framer-motion";
import { useRef } from "react";
import { FaQuoteLeft } from "react-icons/fa";
import Image from "next/image";

const testimonials = [
  {
    quote:
      "Line-A-Link completely changed my Yellow Line ride. I've met awesome people going to Cyber Hub, and the AI icebreakers actually work!",
    name: "Sarah J.",
    role: "Daily Commuter",
    route: "Yellow Line",
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/25",
    avatar: "https://placehold.co/100x100/f59e0b/0b1120?text=SJ",
  },
  {
    quote:
      "My 50-minute college commute used to drag forever. Finding fellow students on the Blue Line made mornings something I genuinely look forward to.",
    name: "David L.",
    role: "University Student",
    route: "Blue Line",
    badge: "bg-blue-500/15 text-blue-300 border-blue-400/25",
    avatar: "https://placehold.co/100x100/3b82f6/ffffff?text=DL",
  },
  {
    quote:
      "Verified profiles and the built-in chat gave me confidence to connect. Coordinating which station gate or coach to meet at takes seconds.",
    name: "Maria K.",
    role: "Product Designer",
    route: "Red Line",
    badge: "bg-red-500/15 text-red-300 border-red-400/25",
    avatar: "https://placehold.co/100x100/ef4444/ffffff?text=MK",
  },
];

const Testimonials = () => {
  const titleRef = useRef(null);
  const isTitleInView = useInView(titleRef, { once: true, margin: "-80px" });

  const cardsRef = useRef(null);
  const areCardsInView = useInView(cardsRef, { once: true, margin: "-80px" });

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.14 },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 90, damping: 18 },
    },
  };

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={isTitleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-400/20 bg-[#111a2e]/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Rider Stories
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
            Trusted by Commuters Like You
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Real stories from riders making every line feel a little more human.
          </p>
        </motion.div>

        <motion.div
          ref={cardsRef}
          variants={containerVariants}
          initial="hidden"
          animate={areCardsInView ? "visible" : "hidden"}
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              className="flex flex-col justify-between rounded-2xl border border-slate-400/15 bg-[#111a2e]/80 p-8 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-slate-400/30 hover:bg-[#152038]"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <FaQuoteLeft className="h-6 w-6 text-amber-400/60" />
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${testimonial.badge}`}
                  >
                    {testimonial.route}
                  </span>
                </div>
                <blockquote className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  {`"${testimonial.quote}"`}
                </blockquote>
              </div>

              <footer className="mt-8 flex items-center gap-3.5 border-t border-slate-400/10 pt-5">
                <Image
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-slate-400/20"
                  src={testimonial.avatar}
                  alt={`Avatar of ${testimonial.name}`}
                  width={44}
                  height={44}
                  unoptimized
                  onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                    e.currentTarget.src =
                      "https://placehold.co/100x100/17223b/f8fafc?text=U";
                  }}
                />
                <div>
                  <p className="font-bold text-slate-100">{testimonial.name}</p>
                  <p className="text-xs text-slate-400">{testimonial.role}</p>
                </div>
              </footer>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
