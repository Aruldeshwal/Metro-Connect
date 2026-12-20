"use client";

import Link from "next/link";

const links = [
  { name: "How It Works", href: "#about" },
  { name: "Features", href: "#features" },
  { name: "Stories", href: "#testimonials" },
  { name: "Contact", href: "#contact" },
];

const NavLinks = () => {
  return (
    <nav
      aria-label="Primary navigation"
      className="rounded-full border border-slate-400/15 bg-[#111a2e]/70 px-2 py-1.5 backdrop-blur-md"
    >
      <ul className="flex items-center gap-1">
        {links.map((link) => (
          <li key={link.name}>
            <Link
              href={link.href}
              className="block rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition-all duration-200 hover:bg-white/5 hover:text-amber-400"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default NavLinks;
