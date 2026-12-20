import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Line-A-Link — Connect on Your Metro Route",
  description:
    "Turn your daily metro commute into great conversations. Match with fellow riders sharing your route, timing, and stations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#f59e0b",
          colorBackground: "#111a2e",
          colorInputBackground: "#0b1120",
          colorInputText: "#f8fafc",
          colorText: "#f8fafc",
          colorTextSecondary: "#94a3b8",
          colorDanger: "#ef4444",
          colorSuccess: "#10b981",
          colorNeutral: "#f8fafc",
          borderRadius: "0.75rem",
          fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
        },
        elements: {
          card: "bg-[#111a2e] border border-slate-400/15 shadow-2xl shadow-black/50",
          headerTitle: "text-slate-50 font-bold",
          headerSubtitle: "text-slate-400",
          socialButtonsBlockButton:
            "bg-[#17223b] border border-slate-400/20 text-slate-100 hover:bg-[#1e2d4d] transition-colors",
          socialButtonsBlockButtonText: "text-slate-100 font-medium",
          dividerLine: "bg-slate-400/15",
          dividerText: "text-slate-400",
          formFieldLabel: "text-slate-300 font-medium",
          formFieldInput:
            "bg-[#0b1120] border border-slate-400/20 text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:ring-amber-400/30",
          formButtonPrimary:
            "bg-amber-500 hover:bg-amber-400 text-[#0b1120] font-bold shadow-lg shadow-amber-500/20 transition-all",
          footerActionLink: "text-amber-400 hover:text-amber-300",
          identityPreviewText: "text-slate-100",
          identityPreviewEditButton: "text-amber-400 hover:text-amber-300",
          userButtonPopoverCard:
            "bg-[#111a2e] border border-slate-400/20 shadow-2xl",
          userButtonPopoverActionButton:
            "text-slate-200 hover:bg-[#17223b] hover:text-white",
          userButtonPopoverFooter: "hidden",
        },
      }}
    >
      <html lang="en" className="dark">
        <body className="font-sans bg-[#0b1120] text-slate-50 min-h-screen antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
