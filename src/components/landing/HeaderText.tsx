"use client";

import RotatingText from "@/components/blocks/TextAnimations/RotatingText/RotatingText";
import React from "react";

const HeaderText = () => {
  return (
    <div className="z-20 flex w-full flex-col items-center gap-5 md:items-start">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/25 bg-amber-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
        <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]" />
        Your daily commute, upgraded
      </div>

      <h1 className="max-w-4xl text-5xl font-extrabold leading-[1.06] tracking-tight text-slate-50 sm:text-6xl lg:text-[4.25rem]">
        <span className="block">Connect your commute.</span>
        <span className="mt-3 flex flex-wrap items-center justify-center gap-3 md:justify-start">
          <span className="text-slate-200">Share the</span>
          <span className="inline-flex min-w-36 justify-center overflow-hidden rounded-2xl border border-amber-300/30 bg-linear-to-r from-amber-400 via-orange-400 to-amber-500 px-4 py-1.5 text-[#0b1120] shadow-lg shadow-amber-500/20">
            <RotatingText
              texts={["Ride", "Route", "Moment"]}
              mainClassName="text-4xl sm:text-5xl font-extrabold leading-none flex items-center"
              staggerFrom={"last"}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-150%" }}
              staggerDuration={0.025}
              transition={{ type: "spring", damping: 30, stiffness: 400 }}
              rotationInterval={3000}
            />
          </span>
        </span>
      </h1>
    </div>
  );
};

export default HeaderText;
