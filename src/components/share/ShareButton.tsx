"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, MessageCircle, Share2, X } from "lucide-react";
import {
  ShareCardImage,
  SHARE_SITE,
  shortenText,
  type ShareCardData,
  type ShareCardLabels,
} from "@/components/share/ShareCardImage";

export interface ShareButtonLabels extends ShareCardLabels {
  button: string;
  preparing: string;
  failed: string;
  previewTitle: string;
  imageAlt: string;
  shareImage: string;
  download: string;
  whatsappText: string;
  saveHint: string;
  close: string;
}

type Status = "idle" | "preparing" | "failed";

interface Preview {
  dataUrl: string;
  file: File;
  canShareFile: boolean;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function canShareFiles(file: File): boolean {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    return typeof nav.share === "function" && typeof nav.canShare === "function" && nav.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** Plain-text version for WhatsApp: verdict first, then claim, fact, source and link. */
export function buildWhatsAppText(data: ShareCardData, labels: ShareCardLabels, pageUrl: string): string {
  const parts = [
    `${labels.verdict[data.verdict]}: ${shortenText(data.claim, 200)}`,
  ];
  if (data.verdict === "true" && labels.trueCaveat) parts.push(labels.trueCaveat);
  parts.push(shortenText(data.fact, 240));
  const source = data.sourceNames.find(Boolean);
  if (source) parts.push(`${labels.source}: ${source}`);
  parts.push(pageUrl);
  return parts.join("\n\n");
}

/**
 * "Share" button: draws the share card off screen, turns it into a PNG with
 * html-to-image and ALWAYS shows it in a popup as a real <img> (data URL), so
 * the user can press and hold it to save or share, even in in-app browsers
 * where downloads silently fail. The popup offers "Share image" (only when the
 * browser can share files), "Download" and "Share as text on WhatsApp".
 * We never say the image was saved, because the page cannot know that.
 */
export function ShareButton({
  data,
  labels,
  fileName,
  anchor,
}: {
  data: ShareCardData;
  labels: ShareButtonLabels;
  fileName: string;
  /** Element id on this page to link to, e.g. a myth card. */
  anchor?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [mounted, setMounted] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `share-title-${fileName}`;

  const close = useCallback(() => {
    setPreview(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  // Esc closes; Tab stays inside the popup; focus the close button on open.
  useEffect(() => {
    if (!preview) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [preview, close]);

  async function onClick() {
    if (status === "preparing") return;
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
      const dataUrl = await toDataUrl(blob);
      setPreview({ dataUrl, file, canShareFile: canShareFiles(file) });
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  async function shareImage() {
    if (!preview) return;
    try {
      await navigator.share({ files: [preview.file], text: `https://${SHARE_SITE}` });
    } catch {
      // Cancelled or blocked: the image stays in the popup to press and hold.
    }
  }

  const pageUrl =
    typeof window === "undefined"
      ? `https://${SHARE_SITE}`
      : `https://${SHARE_SITE}${window.location.pathname}${anchor ? `#${anchor}` : ""}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(buildWhatsAppText(data, labels, pageUrl))}`;

  const btn =
    "w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full text-[16px] font-semibold text-center transition-colors";

  return (
    <div className="flex flex-wrap items-center gap-2 min-w-0">
      <button
        ref={triggerRef}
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
        <span>{status === "preparing" ? labels.preparing : labels.button}</span>
      </button>
      <span aria-live="polite" className="text-[14px] text-[#4a5954] min-w-0">
        {status === "failed" ? labels.failed : ""}
      </span>

      {mounted &&
        createPortal(
          // Kept off screen; only the inner card is turned into the image.
          <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none" }}>
            <ShareCardImage ref={cardRef} data={data} labels={labels} />
          </div>,
          document.body
        )}

      {preview &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0b1714]/70 p-3"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
            data-share-backdrop=""
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-share-dialog=""
              className="relative w-full max-w-md max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl bg-[#fffdf8] p-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <h2 id={titleId} className="font-serif text-[20px] font-semibold text-[#152420] pt-2 min-w-0">
                  {labels.previewTitle}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label={labels.close}
                  data-share-close=""
                  className="shrink-0 w-12 h-12 -mr-1 -mt-1 rounded-full flex items-center justify-center text-[#152420] hover:bg-[#f2efe7]"
                >
                  <X className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>

              {/* A real image: press and hold to save or share it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.dataUrl}
                alt={labels.imageAlt}
                data-share-image=""
                className="block w-full h-auto rounded-xl border border-[#e6e0d5]"
              />

              <p className="mt-3 text-[14px] leading-snug text-[#4a5954]" data-share-hint="">
                {labels.saveHint}
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                {preview.canShareFile && (
                  <button
                    type="button"
                    onClick={shareImage}
                    data-share-native=""
                    className={`${btn} bg-[#0e6359] text-white hover:bg-[#0a4a42]`}
                  >
                    <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{labels.shareImage}</span>
                  </button>
                )}
                <a
                  href={preview.dataUrl}
                  download={preview.file.name}
                  data-share-download=""
                  className={`${btn} border-2 border-[#0e6359] text-[#0e6359] hover:bg-[#e6f2ef]`}
                >
                  <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{labels.download}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-share-whatsapp=""
                  className={`${btn} bg-[#1f8a4c] text-white hover:bg-[#176b3b]`}
                >
                  <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{labels.whatsappText}</span>
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
