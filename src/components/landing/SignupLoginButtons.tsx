"use client";

import { useRouter } from "next/navigation";
import React from "react";

const ButtonSignupLogin = () => {
  const router = useRouter();
  return (
    <div className="z-20 flex items-center gap-2.5">
      <button
        type="button"
        className="rounded-xl border border-slate-400/20 bg-[#111a2e]/80 px-4 py-2 text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-blue-400/50 hover:bg-[#17223b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        onClick={() => router.push("/login")}
      >
        Log In
      </button>

      <button
        type="button"
        className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-[#0b1120] shadow-md shadow-amber-500/20 transition-all duration-200 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        onClick={() => router.push("/signup")}
      >
        Sign Up
      </button>
    </div>
  );
};

export default ButtonSignupLogin;
