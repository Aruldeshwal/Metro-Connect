"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiMail, FiMapPin, FiCheckCircle, FiSend } from "react-icons/fi";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }
      setSucceeded(true);
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send message."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (succeeded) {
    return (
      <div className="flex min-h-screen flex-col metro-ambient-bg text-slate-50">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-5 pt-24 pb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="metro-panel max-w-md rounded-3xl p-10 text-center"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <FiCheckCircle className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-50">Thank You!</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Your message has been sent successfully. We will be in touch
              shortly.
            </p>
            <button
              type="button"
              onClick={() => setSucceeded(false)}
              className="mt-6 rounded-xl border border-slate-400/20 bg-[#17223b] px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400/40"
            >
              Send Another Message
            </button>
          </motion.div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden metro-ambient-bg text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 metro-grid-bg opacity-45"
      />
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-5 pt-36 pb-24 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
            Support &amp; Feedback
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl">
            Get in Touch
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
            We welcome your questions, feedback, and partnership inquiries.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <div className="metro-panel rounded-3xl p-8">
              <div className="mb-4 h-1 w-12 rounded-full metro-line-accent" />
              <h2 className="text-2xl font-bold text-slate-50">
                Contact Information
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Fill out the form, and we will get back to you within 24 hours.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-amber-400 ring-1 ring-inset ring-amber-500/25">
                    <FiMail className="h-5 w-5" />
                  </div>
                  <a
                    href="mailto:aruldeshwal1@gmail.com"
                    className="text-base font-medium text-slate-200 transition-colors hover:text-amber-400"
                  >
                    support@linealink.com
                  </a>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-500/25">
                    <FiMapPin className="h-5 w-5" />
                  </div>
                  <p className="text-base font-medium text-slate-200">
                    Faridabad, Haryana, India
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="metro-panel relative overflow-hidden rounded-3xl p-8"
          >
            <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Your name"
                  className="block w-full rounded-xl border border-slate-400/20 bg-[#0b1120]/85 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                  className="block w-full rounded-xl border border-slate-400/20 bg-[#0b1120]/85 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-1.5 block text-sm font-medium text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  minLength={10}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  placeholder="How can we help?"
                  className="block w-full resize-none rounded-xl border border-slate-400/20 bg-[#0b1120]/85 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-colors focus:border-amber-400"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl metro-cta-gradient px-6 py-3.5 text-sm font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FiSend className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
