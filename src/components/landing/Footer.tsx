"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FiGithub, FiTwitter, FiLinkedin } from "react-icons/fi";

const Footer = () => {
  const socialLinks = [
    {
      name: "LinkedIn",
      icon: <FiLinkedin className="h-5 w-5" />,
      href: "https://www.linkedin.com/in/arul-deshwal-1367b1327/",
    },
    {
      name: "Twitter",
      icon: <FiTwitter className="h-5 w-5" />,
      href: "https://x.com/ArulDeshwal",
    },
    {
      name: "GitHub",
      icon: <FiGithub className="h-5 w-5" />,
      href: "https://github.com/Aruldeshwal",
    },
  ];

  const footerLinks = [
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
    { name: "Privacy Policy", path: "/privacy" },
    { name: "Terms", path: "/conditions" },
  ];

  return (
    <footer className="relative border-t border-slate-400/15 bg-[#090e1a]">
      <div className="h-[2px] w-full metro-line-accent opacity-60" />

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-slate-400/20 bg-[#111a2e]">
                <Image
                  src="/images/logo/Line-A-Link.png"
                  alt="Line-A-Link"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-50">
                Line<span className="text-amber-400">-A-</span>Link
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Connecting commuters on shared metro lines — turning everyday rides
              into brighter journeys.
            </p>
          </div>

          <div className="flex flex-col gap-10 sm:flex-row md:gap-20">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.path}
                      className="text-sm text-slate-400 transition-colors duration-200 hover:text-amber-400"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                Follow Us
              </h3>
              <div className="mt-4 flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-400/15 bg-[#111a2e] text-slate-300 transition-all duration-200 hover:border-amber-400/40 hover:bg-[#17223b] hover:text-amber-400"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-400/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Line-A-Link. All rights reserved.</p>
          <p>Made for Delhi NCR metro commuters</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
