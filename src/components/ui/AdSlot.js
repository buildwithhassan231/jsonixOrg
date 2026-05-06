"use client";

import { useEffect, useRef } from "react";

// Set to true when AdSense is approved and ready to activate
const ADS_ENABLED = false;

/**
 * AdSlot — completely invisible when ADS_ENABLED = false.
 * To activate: set ADS_ENABLED = true and add NEXT_PUBLIC_ADSENSE_CLIENT env var.
 */
export function AdSlot({ slot, format = "auto", width = 728, height = 90, className = "" }) {
  const adRef = useRef(null);

  useEffect(() => {
    if (ADS_ENABLED && process.env.NEXT_PUBLIC_ADSENSE_CLIENT && adRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense not loaded yet
      }
    }
  }, []);

  // Render nothing until ads are enabled
  if (!ADS_ENABLED) return null;

  return (
    <div className={className} aria-label="Advertisement">
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block", width: `${width}px`, height: `${height}px` }}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
