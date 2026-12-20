"use client";

import React from "react";
import { motion } from "framer-motion";

interface Step {
  id: number;
  name: string;
  icon: React.ReactNode;
}

interface ProgressBarProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  steps,
  currentStep,
  className = "",
}) => {
  const progressPercentage =
    steps.length > 1 ? ((currentStep - 1) / (steps.length - 1)) * 100 : 100;

  return (
    <div className={`mb-8 ${className}`}>
      <div className="mb-2 flex items-center justify-between">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`flex flex-col items-center transition-colors duration-500 ${
              currentStep >= step.id ? "text-amber-400" : "text-slate-500"
            }`}
          >
            {step.icon}
            <span className="mt-1 text-xs font-medium">{step.name}</span>
          </div>
        ))}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#17223b]">
        <motion.div
          className="h-1.5 rounded-full metro-line-accent"
          initial={{ width: "0%" }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
