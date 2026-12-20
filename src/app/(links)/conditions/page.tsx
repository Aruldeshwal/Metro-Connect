"use client";

import Link from "next/link";
import React from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <div className="mb-8">
    <h2 className="mb-4 border-b border-amber-400/25 pb-2.5 text-xl font-bold text-slate-50 sm:text-2xl">
      {title}
    </h2>
    <div className="space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
      {children}
    </div>
  </div>
);

const TermsAndConditions = () => {
  return (
    <div className="relative flex min-h-screen flex-col metro-ambient-bg text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-40"
      />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-5 pt-36 pb-24 sm:px-8">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-400/20 bg-[#111a2e]/80 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Legal
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Last Updated: August 26, 2025
          </p>
        </div>

        <div className="metro-panel relative overflow-hidden rounded-3xl p-7 sm:p-10">
          <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
          <p className="mb-8 text-base leading-relaxed text-slate-300">
            {`Welcome to Line-A-Link. These terms and conditions outline the rules and regulations for the use of Line-A-Link's services. By accessing and using our application, you accept and agree to be bound by the terms and provisions of this agreement.`}
          </p>

          <Section title="1. The Service">
            <p>
              {`Line-A-Link provides a platform to connect individuals ("Users") for the purpose of sharing commutes and journeys ("Links"). Our service includes route matching, profile creation, in-app chat functionalities, and AI-powered conversational aids ("AI Icebreakers"). We are a neutral facilitator and are not a party to any agreement between Users.`}
            </p>
          </Section>

          <Section title="2. User Accounts and Conduct">
            <p>
              {`To use Line-A-Link, you must register for an account and provide accurate and complete information. You are solely responsible for the activity that occurs on your account and for keeping your password secure.`}
            </p>
            <p>
              {`You agree not to use the service for any unlawful purpose or to engage in any form of harassment, discrimination, or harmful behavior towards other Users. Your safety is your personal responsibility; we encourage you to exercise caution and good judgment when arranging Links with others.`}
            </p>
          </Section>

          <Section title="3. AI Icebreakers">
            <p>
              {`Our AI Icebreakers feature is designed to facilitate comfortable initial interactions. These suggestions are generated automatically. Line-A-Link is not responsible for the content of these suggestions or any conversations that arise from them. Users are encouraged to use this feature responsibly and respectfully.`}
            </p>
          </Section>

          <Section title="4. Privacy">
            <p>
              {`Your privacy is of paramount importance to us. Our `}
              <Link
                href="/privacy"
                className="font-medium text-amber-400 hover:underline"
              >
                Privacy Policy
              </Link>
              {`, which is incorporated into these Terms by reference, explains how we collect, use, and protect your personal information. Please review it carefully.`}
            </p>
          </Section>

          <Section title="5. Limitation of Liability">
            <p>
              {`Line-A-Link is provided on an "as is" and "as available" basis. We do not guarantee the safety, legality, or quality of the Links arranged through our platform. To the fullest extent permitted by law, Line-A-Link shall not be liable for any direct, indirect, incidental, or consequential damages arising out of your use of the service or your interactions with other Users.`}
            </p>
          </Section>

          <Section title="6. Termination">
            <p>
              {`We may terminate or suspend your account at our sole discretion, without prior notice or liability, for any reason, including a breach of these Terms. Upon termination, your right to use the Service will immediately cease.`}
            </p>
          </Section>

          <Section title="7. Changes to Terms">
            <p>
              {`We reserve the right to modify these terms at any time. We will notify you of any changes by posting the new Terms and Conditions on this page. You are advised to review this page periodically for any changes.`}
            </p>
          </Section>

          <Section title="8. Contact Us">
            <p>
              {`If you have any inquiries regarding these Terms and Conditions, please do not hesitate to contact us at `}
              <a
                href="mailto:aruldeshwal1@gmail.com"
                className="font-medium text-amber-400 hover:underline"
              >
                support@linealink.com
              </a>
              {`.`}
            </p>
          </Section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TermsAndConditions;
