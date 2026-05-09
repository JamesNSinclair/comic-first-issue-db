"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

type CoverZoomModalProps = {
  imageUrl: string | null;
  title: string;
  onClose: () => void;
};

export function CoverZoomModal({ imageUrl, title, onClose }: CoverZoomModalProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!imageUrl) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        title="Close cover"
        className="absolute right-4 top-4 inline-flex size-10 items-center justify-center rounded-md bg-white text-ink transition hover:bg-accent"
        onClick={onClose}
      >
        <X size={20} />
      </button>
      <Image
        src={imageUrl}
        alt={title}
        width={900}
        height={1350}
        unoptimized
        className="max-h-[88vh] max-w-[92vw] rounded-md object-contain shadow-cover"
        onClick={(event) => event.stopPropagation()}
      />
    </div>
  );
}
