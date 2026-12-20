"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { TrainFront } from "lucide-react";

export default function PurpleCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="w-80 rounded-2xl border border-slate-400/15 bg-[#111a2e]/90 p-4 shadow-xl shadow-black/40 transition-all hover:border-amber-400/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-amber-400">
            <TrainFront className="h-5 w-5" />
            Metro Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-slate-300">
          Plan your route, connect with fellow commuters, and explore smarter
          ways to travel.{" "}
          <span className="font-semibold text-amber-400">Line-A-Link</span>{" "}
          makes your metro ride social.
        </CardContent>
      </Card>
    </motion.div>
  );
}
