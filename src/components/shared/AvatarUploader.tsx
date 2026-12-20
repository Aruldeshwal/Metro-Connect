"use client";

import React, { useRef, useState } from "react";
import { FiCamera, FiLink, FiRotateCcw, FiUpload, FiCheck, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface AvatarUploaderProps {
  currentAvatarUrl: string;
  fallbackAvatarUrl: string;
  onChange: (newAvatarUrl: string | null) => void;
}

const MAX_UPLOAD_SIZE_MB = 8;
const OUTPUT_SIZE_PX = 400;

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = OUTPUT_SIZE_PX;
        canvas.height = OUTPUT_SIZE_PX;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not process image"));
          return;
        }

        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(
          img,
          sx,
          sy,
          minSide,
          minSide,
          0,
          0,
          OUTPUT_SIZE_PX,
          OUTPUT_SIZE_PX
        );

        const webpUrl = canvas.toDataURL("image/webp", 0.85);
        if (webpUrl.startsWith("data:image/webp")) {
          resolve(webpUrl);
        } else {
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        }
      };
      img.onerror = () => reject(new Error("Could not read image file"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to load file"));
    reader.readAsDataURL(file);
  });
}

export default function AvatarUploader({
  currentAvatarUrl,
  fallbackAvatarUrl,
  onChange,
}: AvatarUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const previewUrl = currentAvatarUrl || fallbackAvatarUrl;
  const isCustom = Boolean(
    currentAvatarUrl && currentAvatarUrl !== fallbackAvatarUrl
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP, or GIF).");
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
      toast.error(`Please pick an image smaller than ${MAX_UPLOAD_SIZE_MB} MB.`);
      return;
    }

    setIsProcessing(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onChange(dataUrl);
      setShowUrlInput(false);
      toast.success("Photo ready! Click Save Identity to apply.");
    } catch (err) {
      console.error(err);
      toast.error("Could not process that image. Please try another.");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Invalid protocol");
      }
      onChange(trimmed);
      setUrlDraft("");
      setShowUrlInput(false);
      toast.success("Image URL applied! Click Save Identity to save.");
    } catch {
      toast.error("Please enter a valid http:// or https:// image URL.");
    }
  };

  const handleReset = () => {
    onChange(null);
    setShowUrlInput(false);
    setUrlDraft("");
    toast.success("Reverted to default photo. Click Save Identity to save.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        {/* Live avatar preview */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative block h-24 w-24 overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-[#0b1120] shadow-lg shadow-amber-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="Upload custom profile picture"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Profile picture preview"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = fallbackAvatarUrl;
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b1120]/65 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <FiCamera className="h-5 w-5 text-amber-300" />
              <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-100">
                Change
              </span>
            </div>
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0b1120]/80">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
              </div>
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Profile Picture
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="rounded-xl bg-amber-500 text-xs font-bold text-[#0b1120] hover:bg-amber-400"
            >
              <FiUpload className="h-3.5 w-3.5" />
              Upload Photo
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setShowUrlInput((prev) => !prev)}
              className="rounded-xl text-xs"
            >
              <FiLink className="h-3.5 w-3.5" />
              Paste URL
            </Button>

            {isCustom && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleReset}
                className="rounded-xl text-xs text-slate-400 hover:text-red-300"
              >
                <FiRotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            Auto-cropped to square (PNG, JPG, WebP, or GIF). Saved directly to
            your profile.
          </p>
        </div>
      </div>

      {/* Expandable URL input */}
      {showUrlInput && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-400/15 bg-[#0b1120]/75 p-2.5">
          <Input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyUrl();
              }
            }}
            placeholder="https://example.com/your-photo.jpg"
            className="h-9 flex-1 border-slate-400/15 bg-[#111a2e] text-xs text-slate-100"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleApplyUrl}
            className="h-9 rounded-lg bg-amber-500 text-xs font-bold text-[#0b1120] hover:bg-amber-400"
          >
            <FiCheck className="h-3.5 w-3.5" />
            Apply
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => {
              setShowUrlInput(false);
              setUrlDraft("");
            }}
            aria-label="Cancel URL input"
            className="h-9 w-9 rounded-lg"
          >
            <FiX className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
