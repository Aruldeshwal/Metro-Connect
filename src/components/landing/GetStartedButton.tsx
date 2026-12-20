"use client";

import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { useRouter } from "next/navigation";

export default function GetStartedButton() {
  const router = useRouter();

  return (
    <div className="flex w-full flex-col items-center gap-3.5 sm:flex-row md:justify-start">
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="relative z-20 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl metro-cta-gradient px-7 py-3 text-base font-bold text-[#0b1120] shadow-lg shadow-amber-500/25 transition-all duration-200 hover:brightness-110 sm:w-auto"
        onClick={() => router.push("/signup")}
      >
        Start Riding Together
        <ArrowRight className="h-5 w-5" />
      </motion.button>

      <motion.a
        href="#about"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="relative z-20 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-400/20 bg-[#111a2e]/80 px-7 py-3 text-base font-semibold text-slate-200 backdrop-blur-md transition-all duration-200 hover:border-blue-400/50 hover:bg-[#17223b] hover:text-white sm:w-auto"
      >
        <Compass className="h-5 w-5 text-blue-400" />
        How It Works
      </motion.a>
    </div>
  );
}
