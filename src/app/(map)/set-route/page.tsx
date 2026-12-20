"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Map from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { FiMapPin, FiCalendar, FiClock, FiCheck, FiSearch } from "react-icons/fi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

import useFetchStationAndLine from "@/hooks/useFetchStationandLines";
import { MetroStation } from "@/types/metrostation";
import { MetroLine } from "@/types/metroline";
import { useMetroGraph } from "@/hooks/useMetroGraph";
import MetroRouteHighlighter from "@/components/shared/RouteHighlighter";
import AppNavbar from "@/components/shared/AppNavbar";
import { useUser } from "@clerk/nextjs";
import { findShortestRoute } from "@/lib/graph/findShortestRoute";

const MetroMapContent = () => {
  const { user } = useUser();
  const { graph, isLoading } = useMetroGraph();
  const [stations, setStations] = useState<MetroStation[]>([]);
  const [, setLines] = useState<MetroLine[]>([]);
  const [startStation, setStartStation] = useState<MetroStation | null>(null);
  const [endStation, setEndStation] = useState<MetroStation | null>(null);
  const [selectedDay, setSelectedDay] = useState("1");
  const [preferredTime, setPreferredTime] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isStartPopoverOpen, setIsStartPopoverOpen] = useState(false);
  const [isEndPopoverOpen, setIsEndPopoverOpen] = useState(false);
  const [searchMode, setSearchMode] = useState<"start" | "end">("start");

  const router = useRouter();

  useFetchStationAndLine({
    setStations: setStations,
    setLines: setLines,
  });

  const filteredStations =
    searchTerm.length > 0
      ? stations.filter((s) =>
          s.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : [];

  const handleSelectStart = (station: MetroStation) => {
    setStartStation(station);
    setIsStartPopoverOpen(false);
    setSearchTerm("");
  };

  const handleSelectEnd = (station: MetroStation) => {
    setEndStation(station);
    setIsEndPopoverOpen(false);
    setSearchTerm("");
  };

  const shortestPathIds = useMemo(() => {
    if (!startStation || !endStation || !graph) {
      return [];
    }
    return findShortestRoute(startStation.id, endStation.id, graph);
  }, [startStation, endStation, graph]);

  const handleSaveRoute = async () => {
    if (!startStation || !endStation) {
      toast.error("Please select both a start and an end station.", {
        description: "Incomplete Route",
      });
      return;
    }

    const finalData = {
      start_station_id: startStation.id,
      end_station_id: endStation.id,
      days_of_week: selectedDay,
      preferred_start_time: preferredTime ? preferredTime : null,
      calculated_station_ids_path: shortestPathIds,
    };

    const res = await fetch(`/api/routeSaver/${user?.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalData),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Failed to save route");
    }

    toast.success("Route Saved", {
      description: `Saved route from ${startStation.name} to ${endStation.name}.`,
    });
    router.push("/dashboard");
  };

  return (
    <>
      <div className="metro-panel absolute top-4 left-4 right-4 z-20 overflow-hidden rounded-3xl p-5 sm:right-auto sm:w-[360px]">
        <div className="absolute inset-x-0 top-0 h-[3px] metro-line-accent" />

        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">
            Route Planner
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-50">
            Set Your Daily Route
          </h2>
        </div>

        <div className="space-y-4">
          {/* Start Station */}
          <div>
            <Label className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-amber-400/30" />
              Start Station
            </Label>
            <Popover open={isStartPopoverOpen} onOpenChange={setIsStartPopoverOpen}>
              <PopoverTrigger asChild>
                <div className="relative">
                  <FiMapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
                  <Input
                    placeholder="Select a starting station..."
                    value={startStation?.name || ""}
                    readOnly
                    className={`h-11 cursor-pointer rounded-xl pl-10 text-sm text-slate-50 placeholder:text-slate-500 transition-colors ${
                      startStation
                        ? "border-amber-400/45 bg-amber-500/10"
                        : "border-slate-400/20 bg-[#0b1120]/85 hover:border-slate-400/40"
                    }`}
                    onClick={() => {
                      setSearchMode("start");
                      setIsStartPopoverOpen(true);
                    }}
                  />
                </div>
              </PopoverTrigger>
              {searchMode === "start" && isStartPopoverOpen && (
                <PopoverContent
                  align="start"
                  className="w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-2xl border-slate-400/20 bg-[#111a2e] p-0 shadow-2xl"
                >
                  <div className="relative border-b border-slate-400/15 p-2">
                    <FiSearch className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <Input
                      placeholder="Search for a station..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-9 rounded-lg border-slate-400/15 bg-[#0b1120] pl-9 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div className="custom-scrollbar max-h-52 overflow-y-auto p-1">
                    {filteredStations.length > 0 ? (
                      filteredStations.map((station) => (
                        <div
                          key={station.id}
                          role="button"
                          tabIndex={0}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-amber-500/15 hover:text-amber-200"
                          onClick={() => handleSelectStart(station)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleSelectStart(station)
                          }
                        >
                          {station.name}
                        </div>
                      ))
                    ) : (
                      <p className="px-3 py-4 text-center text-xs text-slate-400">
                        {searchTerm.length > 0
                          ? "No stations found."
                          : "Type a station name to search."}
                      </p>
                    )}
                  </div>
                </PopoverContent>
              )}
            </Popover>
          </div>

          {/* End Station */}
          <div>
            <Label className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-blue-500/30" />
              End Station
            </Label>
            <Popover open={isEndPopoverOpen} onOpenChange={setIsEndPopoverOpen}>
              <PopoverTrigger asChild>
                <div className="relative">
                  <FiMapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-400" />
                  <Input
                    placeholder="Select an ending station..."
                    value={endStation?.name || ""}
                    readOnly
                    className={`h-11 cursor-pointer rounded-xl pl-10 text-sm text-slate-50 placeholder:text-slate-500 transition-colors ${
                      endStation
                        ? "border-blue-400/45 bg-blue-500/10"
                        : "border-slate-400/20 bg-[#0b1120]/85 hover:border-slate-400/40"
                    }`}
                    onClick={() => {
                      setSearchMode("end");
                      setIsEndPopoverOpen(true);
                    }}
                  />
                </div>
              </PopoverTrigger>
              {searchMode === "end" && isEndPopoverOpen && (
                <PopoverContent
                  align="start"
                  className="w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-2xl border-slate-400/20 bg-[#111a2e] p-0 shadow-2xl"
                >
                  <div className="relative border-b border-slate-400/15 p-2">
                    <FiSearch className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <Input
                      placeholder="Search for a station..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-9 rounded-lg border-slate-400/15 bg-[#0b1120] pl-9 text-sm text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                  <div className="custom-scrollbar max-h-52 overflow-y-auto p-1">
                    {filteredStations.length > 0 ? (
                      filteredStations.map((station) => (
                        <div
                          key={station.id}
                          role="button"
                          tabIndex={0}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-blue-500/15 hover:text-blue-200"
                          onClick={() => handleSelectEnd(station)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleSelectEnd(station)
                          }
                        >
                          {station.name}
                        </div>
                      ))
                    ) : (
                      <p className="px-3 py-4 text-center text-xs text-slate-400">
                        {searchTerm.length > 0
                          ? "No stations found."
                          : "Type a station name to search."}
                      </p>
                    )}
                  </div>
                </PopoverContent>
              )}
            </Popover>
          </div>

          {/* Day & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <FiCalendar className="h-3.5 w-3.5 text-slate-400" />
                Day
              </Label>
              <Select onValueChange={setSelectedDay} value={selectedDay}>
                <SelectTrigger className="h-11 w-full rounded-xl border-slate-400/20 bg-[#0b1120]/85 text-sm text-slate-100">
                  <SelectValue placeholder="Day" />
                </SelectTrigger>
                <SelectContent className="border-slate-400/20 bg-[#111a2e] text-slate-100">
                  <SelectItem value="1">Monday</SelectItem>
                  <SelectItem value="2">Tuesday</SelectItem>
                  <SelectItem value="3">Wednesday</SelectItem>
                  <SelectItem value="4">Thursday</SelectItem>
                  <SelectItem value="5">Friday</SelectItem>
                  <SelectItem value="6">Saturday</SelectItem>
                  <SelectItem value="7">Sunday</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <FiClock className="h-3.5 w-3.5 text-slate-400" />
                Time
              </Label>
              <Input
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="h-11 rounded-xl border-slate-400/20 bg-[#0b1120]/85 text-sm text-slate-100"
              />
            </div>
          </div>
        </div>

        <Button
          onClick={async () => {
            try {
              await handleSaveRoute();
            } catch (error) {
              console.error("Failed to save route:", error);
              toast.error("Could not save your route. Please try again.");
            }
          }}
          className="mt-5 h-11 w-full rounded-xl metro-cta-gradient text-sm font-bold text-[#0b1120] shadow-lg shadow-amber-500/20 hover:brightness-110"
        >
          <FiCheck className="h-4 w-4" />
          Confirm Metro Route
        </Button>
      </div>

      {/* Route Visualizer */}
      <MetroRouteHighlighter
        startStation={startStation}
        endStation={endStation}
        isLoading={isLoading}
        graph={graph}
        stations={stations}
        shortestPathIds={shortestPathIds}
      />
    </>
  );
};

export default function SetRoutePage() {
  const position = { lat: 28.62, lng: 77.22 };

  if (!process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN) {
    return (
      <div className="flex min-h-screen flex-col metro-ambient-bg text-slate-50">
        <AppNavbar />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="metro-panel rounded-3xl p-8 text-center">
            <p className="font-semibold text-red-400">
              Error: Mapbox token not configured in .env.local.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0b1120]">
      <Toaster position="top-center" richColors />
      <AppNavbar />
      <div className="relative min-h-0 flex-1 w-full">
        <Map
          longitude={position.lng}
          latitude={position.lat}
          zoom={11}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}
          style={{ width: "100%", height: "100%" }}
        >
          <MetroMapContent />
        </Map>
      </div>
    </div>
  );
}
