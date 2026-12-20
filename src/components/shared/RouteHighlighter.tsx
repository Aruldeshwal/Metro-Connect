"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Source, Layer, Marker, useMap } from "react-map-gl/mapbox";
import { MetroStation } from "@/types/metrostation";

import StationListModal from "./StationListModal";

type AdjacencyList = globalThis.Map<string, Set<string>>;

interface MetroRouteHighlighterProps {
  startStation: MetroStation | null;
  endStation: MetroStation | null;
  isLoading: boolean;
  graph: AdjacencyList | null;
  stations: MetroStation[];
  shortestPathIds: string[];
}

function toLngLat(station: MetroStation | null): [number, number] | null {
  if (!station) return null;
  const lat =
    typeof station.latitude === "string"
      ? parseFloat(station.latitude)
      : Number(station.latitude);
  const lng =
    typeof station.longitude === "string"
      ? parseFloat(station.longitude)
      : Number(station.longitude);

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return [lng, lat];
  }
  return null;
}

const MetroRouteHighlighter: React.FC<MetroRouteHighlighterProps> = ({
  startStation,
  endStation,
  isLoading,
  stations,
  shortestPathIds,
}) => {
  const { current: map } = useMap();
  const [hiddenRouteKey, setHiddenRouteKey] = useState<string | null>(null);

  const stationsMap = useMemo(
    () =>
      new globalThis.Map<string, MetroStation>(
        stations.map((station) => [station.id, station] as [string, MetroStation])
      ),
    [stations]
  );

  const coordinates = useMemo(() => {
    if (!shortestPathIds?.length) return [] as [number, number][];
    return shortestPathIds
      .map((stationId) => toLngLat(stationsMap.get(stationId) ?? null))
      .filter((coord): coord is [number, number] => coord !== null);
  }, [shortestPathIds, stationsMap]);

  const polylineGeoJSON = useMemo(() => {
    if (!coordinates.length) return null;
    return {
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates,
      },
      properties: {},
    } as GeoJSON.Feature<GeoJSON.LineString>;
  }, [coordinates]);

  const routeStationsForModal = useMemo(
    () =>
      shortestPathIds
        .map((id) => stationsMap.get(id))
        .filter((station): station is MetroStation => Boolean(station)),
    [shortestPathIds, stationsMap]
  );

  const startCoord = useMemo(() => toLngLat(startStation), [startStation]);
  const endCoord = useMemo(() => toLngLat(endStation), [endStation]);

  // Smoothly fit the single parent Mapbox map to the active route or selected station
  useEffect(() => {
    if (!map) return;

    if (coordinates.length >= 2) {
      let minLng = coordinates[0][0];
      let maxLng = coordinates[0][0];
      let minLat = coordinates[0][1];
      let maxLat = coordinates[0][1];

      for (const [lng, lat] of coordinates) {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }

      map.fitBounds(
        [
          [minLng, minLat],
          [maxLng, maxLat],
        ],
        { padding: { top: 90, bottom: 90, left: 400, right: 120 }, duration: 700, maxZoom: 13.5 }
      );
    } else if (startCoord) {
      map.flyTo({ center: startCoord, zoom: 12.5, duration: 600 });
    } else if (endCoord) {
      map.flyTo({ center: endCoord, zoom: 12.5, duration: 600 });
    }
  }, [map, coordinates, startCoord, endCoord]);

  const routeKey = shortestPathIds.join("|");
  const shouldShowStationListModal = Boolean(
    polylineGeoJSON && routeKey && hiddenRouteKey !== routeKey
  );

  return (
    <>
      {isLoading && (
        <div className="metro-panel fixed bottom-5 left-1/2 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium text-slate-200">
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-amber-400/25 border-t-amber-400" />
            Loading metro network...
          </span>
        </div>
      )}

      {polylineGeoJSON && (
        <Source id="route" type="geojson" data={polylineGeoJSON}>
          <Layer
            id="route-line-glow"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": "#f59e0b",
              "line-width": 14,
              "line-opacity": 0.28,
              "line-blur": 6,
            }}
          />
          <Layer
            id="route-line"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": "#fbbf24",
              "line-width": 5,
              "line-opacity": 0.95,
            }}
          />
        </Source>
      )}

      {startCoord && (
        <Marker longitude={startCoord[0]} latitude={startCoord[1]} anchor="center">
          <div
            title={startStation?.name || "Start Station"}
            className="h-4 w-4 rounded-full border-2 border-[#0b1120] bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
          />
        </Marker>
      )}

      {endCoord && (
        <Marker longitude={endCoord[0]} latitude={endCoord[1]} anchor="center">
          <div
            title={endStation?.name || "End Station"}
            className="h-4 w-4 rounded-full border-2 border-[#0b1120] bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.9)]"
          />
        </Marker>
      )}

      <StationListModal
        isOpen={shouldShowStationListModal}
        onClose={() => setHiddenRouteKey(routeKey)}
        stations={routeStationsForModal}
      />
    </>
  );
};

export default MetroRouteHighlighter;
