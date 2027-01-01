"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Share2 } from "lucide-react";
import {
  ShareCardImage,
  SHARE_SITE,
  type ShareCardData,
  type ShareCardLabels,
} from "@/components/share/ShareCardImage";

export interface ShareButtonLabels extends ShareCardLabels {
  button: string;
  preparing: string;
  tapAgain: string;
  downloaded: string;
  failed: string;
}

type Status = "idle" | "preparing" | "ready" | "downloaded" | "failed";

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * "Share" button: draws the share card off screen, turns it into a PNG with
 * html-to-image, then opens the phone's share menu (Web Share API with a
 * file). If the browser cannot share files, the PNG is downloaded instead.
 */
export function ShareButton({
  data,
  labels,
  fileName,
}: {
  data: ShareCardData;
  labels: ShareButtonLabels;
  fileName: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [mounted, setMounted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<File | null>(null);

  async function shareFile(file: File): Promise<"shared" | "cancelled" | "needs_tap" | "unsupported"> {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (typeof nav.share !== "function" || typeof nav.canShare !== "function" || !nav.canShare({ files: [file] })) {
      return "unsupported";
    }
    try {
      await nav.share({ files: [file], text: SHARE_SITE });
      return "shared";
    } catch (e) {
      const name = e instanceof Error ? e.name : "";
      if (name === "AbortError") return "cancelled";
      // Some phones (iOS Safari) only allow sharing straight after a tap.
      if (name === "NotAllowedError") return "needs_tap";
      return "unsupported";
    }
  }

  async function finish(file: File) {
    const outcome = await shareFile(file);
    if (outcome === "shared" || outcome === "cancelled") {
      setStatus("idle");
      fileRef.current = null;
    } else if (outcome === "needs_tap") {
      setStatus("ready");
    } else {
      download(file, file.name);
      setStatus("downloaded");
    }
  }

  async function onClick() {
    if (status === "preparing") return;
    // The image is already made: share it straight from this tap.
    if (status === "ready" && fileRef.current) {
      await finish(fileRef.current);
      return;
    }
    setStatus("preparing");
    try {
      setMounted(true);
      await nextFrame();
      await nextFrame();
      if (document.fonts?.ready) await document.fonts.ready;
      const node = cardRef.current;
      if (!node) throw new Error("no_node");
      const { toBlob } = await import("html-to-image");
      const blob = await toBlob(node, { pixelRatio: 2, backgroundColor: "#fffdf8", cacheBust: false });
      if (!blob) throw new Error("no_blob");
      const file = new File([blob], `${fileName}.png`, { type: "image/png" });
      fileRef.current = file;
      await finish(file);
    } catch {
      setStatus("failed");
    }
  }

  const label =
    status === "preparing" ? labels.preparing : status === "ready" ? labels.tapAgain : labels.button;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={status === "preparing"}
        data-share-button=""
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full border-2 border-[#0e6359] text-[#0e6359] text-[16px] font-semibold hover:bg-[#e6f2ef] disabled:opacity-60 transition-colors"
      >
        {status === "preparing" ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Share2 className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>
      <span aria-live="polite" className="text-[14px] text-[#4a5954]">
        {status === "downloaded" ? labels.downloaded : status === "failed" ? labels.failed : ""}
      </span>
      {mounted &&
        createPortal(
          // Kept off screen; only the inner card is turned into the image.
          <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none" }}>
            <ShareCardImage ref={cardRef} data={data} labels={labels} />
          </div>,
          document.body
        )}
    </div>
  );
}
