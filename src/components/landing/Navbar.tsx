"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";
import ButtonSignupLogin from "./SignupLoginButtons";
import NavLinks from "./NavLinks";

const Navbar = () => {
  const [isSolid, setIsSolid] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsSolid(window.scrollY > 32);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        isSolid
          ? "border-b border-slate-400/15 bg-[#0b1120]/85 backdrop-blur-xl shadow-lg shadow-black/25"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <div className="hidden md:flex flex-1 justify-center">
          <NavLinks />
        </div>

        <ButtonSignupLogin />
      </div>
    </motion.header>
  );
};

export default Navbar;
