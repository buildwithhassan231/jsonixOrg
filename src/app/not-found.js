import Link from "next/link";
import { TopBar } from "@/components/layout/TopBar";

export default function NotFound() {
  return (
    <div className="flex flex-col h-full">
      <TopBar />
      <main
        className="flex-1 flex flex-col items-center justify-center"
        style={{ marginTop: "54px" }}
      >
        <div className="text-center">
          <div className="text-[80px] font-mono font-semibold text-[var(--border)] leading-none mb-4">
            404
          </div>
          <h1 className="text-[20px] font-semibold text-[var(--text-primary)] mb-2">
            Page not found
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] mb-6">
            The tool you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link
            href="/formatter"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm text-[13px] font-medium bg-[#3B82F6] text-white hover:bg-[#2563EB] no-underline"
          >
            Go to Formatter
          </Link>
        </div>
      </main>
    </div>
  );
}
