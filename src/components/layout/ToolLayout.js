"use client";

import { TopBar } from "./TopBar";
import { Footer } from "./Footer";
import { AdSlot } from "@/components/ui/AdSlot";

/**
 * ToolLayout — page structure:
 *
 *   ┌─────────────────────────────────────┐  ← fixed, z-50
 *   │  TopBar (54px: 2px line + 52px bar) │
 *   ├─────────────────────────────────────┤  ← marginTop: 54px
 *   │                                     │
 *   │  Tool area  (height: 100vh - 54px)  │  ← fills viewport, overflow:hidden
 *   │  [toolbar][editors][statusbar]      │
 *   │                                     │
 *   ├─────────────────────────────────────┤  ← below the fold
 *   │  SEO content (natural height)       │  ← only visible on scroll
 *   ├─────────────────────────────────────┤
 *   │  Footer (36px)                      │
 *   └─────────────────────────────────────┘
 *
 * The document itself scrolls (html/body have no fixed height).
 * The tool area is exactly 100vh - 54px so it fills the screen on load.
 * SEO content and footer live below in normal document flow.
 */
export function ToolLayout({ children }) {
  return (
    <>
      <TopBar />

      {/* Sidebar ad — only on screens > 1400px, absolutely positioned */}
      <div
        className="hidden 2xl:block fixed pointer-events-none"
        style={{ top: "54px", left: 0, width: "168px", bottom: 0, zIndex: 20 }}
      >
        <div className="sticky top-4 flex justify-center pointer-events-auto pt-4">
          <AdSlot slot="sidebar-left" width={160} height={600} />
        </div>
      </div>

      {/*
        Page body — normal document flow, no overflow restrictions.
        marginTop pushes content below the fixed TopBar.
        On 2xl screens, marginLeft makes room for the sidebar ad.
      */}
      <div
        className="2xl:ml-[168px]"
        style={{ marginTop: "54px" }}
      >
        {children}
      </div>

      <Footer />
    </>
  );
}
