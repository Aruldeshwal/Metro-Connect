"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

const Logo = () => {
  return (
    <Link href="/" className="z-20 inline-flex items-center gap-3 group focus:outline-none">
      <motion.div
        whileHover={{ scale: 1.06, rotate: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: "spring", stiffness: 350, damping: 20 }}
        className="relative h-10 w-10 overflow-hidden rounded-xl border border-slate-400/20 bg-[#111a2e] shadow-lg shadow-black/30"
      >
        <Image
          src="/images/logo/Line-A-Link.png"
          alt="Line-A-Link Logo"
          fill
          sizes="40px"
          className="object-cover"
          priority
        />
      </motion.div>
      <span className="text-lg font-extrabold tracking-tight text-slate-50 whitespace-nowrap transition-colors group-hover:text-white">
        Line<span className="text-amber-400">-A-</span>Link
      </span>
    </Link>
  );
};

export default Logo;
