"use client";

import React, { useState } from "react";
import { MetroStation } from "@/types/metrostation";
import { ChevronDown, ChevronUp, ArrowRight, Route } from "lucide-react";

interface StationListModalProps {
  isOpen: boolean;
  onClose: () => void;
  stations: MetroStation[];
}

const StationListModal: React.FC<StationListModalProps> = ({
  isOpen,
  onClose,
  stations,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isOpen || stations.length === 0) return null;

  const totalStations = stations.length;

  return (
    <div
      className={`metro-panel fixed top-20 right-5 z-50 cursor-pointer overflow-hidden rounded-2xl p-4 text-slate-50 transition-all duration-200 ${
        isExpanded ? "w-[310px] max-h-[68vh] overflow-y-auto custom-scrollbar" : "w-fit max-w-[310px]"
      }`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />

      {/* Header */}
      <div
        className={`flex items-center justify-between gap-3 ${
          isExpanded ? "mb-3 border-b border-slate-400/15 pb-3" : "mb-2"
        }`}
      >
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-50">
            Your Route{" "}
            <span className="font-mono text-xs text-amber-400">
              ({totalStations} stops)
            </span>
          </h2>
        </div>
        <span className="text-slate-400">
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </div>

      {/* Content */}
      {isExpanded ? (
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-2">
          {stations.map((station, idx) => (
            <span
              key={station.id}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-200"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  idx === 0
                    ? "bg-amber-400"
                    : idx === totalStations - 1
                    ? "bg-blue-400"
                    : "bg-slate-500"
                }`}
              />
              {station.name}
              {idx < totalStations - 1 && (
                <ArrowRight className="h-3 w-3 text-slate-600" />
              )}
            </span>
          ))}
        </div>
      ) : (
        <p className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <span className="truncate">{stations[0].name}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span className="truncate">{stations[totalStations - 1].name}</span>
        </p>
      )}

      {/* Close button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsExpanded(false);
          onClose();
        }}
        className="mt-3 w-full rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-[#0b1120] transition-colors hover:bg-amber-400"
      >
        Close
      </button>
    </div>
  );
};

export default StationListModal;
