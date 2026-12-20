"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { LayoutDashboard, Map, MessageSquare, User } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/set-route", label: "Route Map", icon: Map },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User },
];

export default function AppNavbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-400/15 bg-[#0b1120]/85 backdrop-blur-xl">
      {/* Subtle signature brand line across top edge */}
      <div className="h-[2px] w-full metro-line-accent opacity-80" />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/dashboard"
          className="flex shrink-0 items-center gap-2.5 group focus:outline-none"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-slate-400/20 bg-[#111a2e] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/images/logo/Line-A-Link.png"
              alt="Line-A-Link"
              fill
              sizes="36px"
              className="object-cover"
            />
          </div>
          <span className="hidden sm:inline text-base font-extrabold tracking-tight text-slate-50">
            Line<span className="text-amber-400">-A-</span>Link
          </span>
        </Link>

        {/* Center navigation */}
        <nav
          aria-label="App navigation"
          className="flex items-center gap-1 rounded-full border border-slate-400/15 bg-[#111a2e]/80 p-1"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href === "/profile" && pathname.startsWith("/profile/"));
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 rounded-full px-3 sm:px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-amber-500 text-[#0b1120] font-semibold shadow-sm shadow-amber-500/25"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right user action */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="flex items-center justify-center rounded-full ring-2 ring-slate-400/20 hover:ring-amber-400/50 transition-all">
            <UserButton />
          </div>
        </div>
      </div>
    </header>
  );
}
