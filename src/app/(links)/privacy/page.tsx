"use client";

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

const PrivacyPolicy = () => {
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
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Last Updated: August 26, 2025
          </p>
        </div>

        <div className="metro-panel relative overflow-hidden rounded-3xl p-7 sm:p-10">
          <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
          <p className="mb-8 text-base leading-relaxed text-slate-300">
            {`Line-A-Link ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application (the "Service"). Please read this policy carefully.`}
          </p>

          <Section title="1. Information We Collect">
            <p>
              {`We may collect information about you in a variety of ways. The information we may collect via the Service includes:`}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-slate-100">Personal Data:</strong>{" "}
                {`Personally identifiable information, such as your name, email address, and profile picture, that you voluntarily give to us when you register with the Service.`}
              </li>
              <li>
                <strong className="text-slate-100">Location Data:</strong>{" "}
                {`We collect precise location data from your device when the app is running in the foreground or background to enable our core feature of route matching. You may disable this at any time through your device's settings, but doing so may limit the functionality of the Service.`}
              </li>
              <li>
                <strong className="text-slate-100">Communications Data:</strong>{" "}
                {`When you communicate with other users via our in-app chat, we may process the content of those communications to ensure the safety and security of our platform.`}
              </li>
              <li>
                <strong className="text-slate-100">Usage Data:</strong>{" "}
                {`Information our servers automatically collect when you access the Service, such as your IP address, browser type, and the pages you have viewed.`}
              </li>
            </ul>
          </Section>

          <Section title="2. How We Use Your Information">
            <p>
              {`Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Service to:`}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>Create and manage your account.</li>
              <li>Match your travel route with relevant commuters.</li>
              <li>Facilitate communication between users.</li>
              <li>Improve the efficiency and operation of the Service.</li>
              <li>Monitor and analyze usage and trends to improve your experience.</li>
              <li>Notify you of updates to the Service.</li>
            </ul>
          </Section>

          <Section title="3. Disclosure of Your Information">
            <p>
              {`We do not share your information with third parties except in the situations described below:`}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-slate-100">With Other Users:</strong>{" "}
                {`To facilitate a Link, certain profile information and your general route will be shared with other users you match with. Your precise, real-time location is only shared when you explicitly agree to a Link.`}
              </li>
              <li>
                <strong className="text-slate-100">By Law or to Protect Rights:</strong>{" "}
                {`We may share your information if we believe it is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others.`}
              </li>
            </ul>
          </Section>

          <Section title="4. Data Security">
            <p>
              {`We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable.`}
            </p>
          </Section>

          <Section title="5. Your Rights and Choices">
            <p>
              {`You may at any time review or change the information in your account or terminate your account by accessing your account settings. Upon your request to terminate your account, we will deactivate or delete your account and information from our active databases.`}
            </p>
          </Section>

          <Section title="6. Contact Us">
            <p>
              {`If you have questions or comments about this Privacy Policy, please contact us at `}
              <a
                href="mailto:aruldeshwal1@gmail.com"
                className="font-medium text-amber-400 hover:underline"
              >
                privacy@linealink.com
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

export default PrivacyPolicy;
