"use client";

import { useState } from "react";

const APPS = [
  { label: "Twitter / X", scheme: "twitter://" },
  { label: "Instagram", scheme: "instagram://" },
  { label: "Spotify", scheme: "spotify://" },
  { label: "YouTube", scheme: "youtube://" },
  { label: "LinkedIn", scheme: "linkedin://" },
  { label: "Slack", scheme: "slack://" },
];

type Result = "checking" | "installed" | "not_installed";

export default function Home() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Confirm JS is running
  if (!mounted) {
    if (typeof window !== "undefined") {
      setTimeout(() => setMounted(true), 0);
    }
  }

  function check(scheme: string) {
    if (busy) return;
    setBusy(true);
    setResults((prev) => ({ ...prev, [scheme]: "checking" }));

    const onVisChange = () => {
      if (document.hidden) {
        document.removeEventListener("visibilitychange", onVisChange);
        clearTimeout(timer);
        setBusy(false);
        setResults((prev) => ({ ...prev, [scheme]: "installed" }));
      }
    };

    document.addEventListener("visibilitychange", onVisChange);

    const timer = setTimeout(() => {
      document.removeEventListener("visibilitychange", onVisChange);
      setBusy(false);
      setResults((prev) => ({ ...prev, [scheme]: "not_installed" }));
    }, 2500);

    window.location.href = scheme;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "white", padding: 24 }}>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 8 }}>
          Deep Link Detector
        </h1>
        <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>
          Tap an app to check if it is installed.
        </p>

        {APPS.map(({ label, scheme }) => {
          const status = results[scheme];
          let borderColor = "#333";
          let bgColor = "#111";
          let statusText = "Tap to check";
          let statusColor = "#666";

          if (status === "checking") {
            borderColor = "#ca8a04";
            bgColor = "rgba(202,138,4,0.1)";
            statusText = "Checking...";
            statusColor = "#facc15";
          } else if (status === "installed") {
            borderColor = "#22c55e";
            bgColor = "rgba(34,197,94,0.1)";
            statusText = "Installed";
            statusColor = "#4ade80";
          } else if (status === "not_installed") {
            borderColor = "#ef4444";
            bgColor = "rgba(239,68,68,0.1)";
            statusText = "Not Found";
            statusColor = "#f87171";
          }

          return (
            <div
              key={scheme}
              onClick={() => check(scheme)}
              style={{
                border: `1px solid ${borderColor}`,
                background: bgColor,
                borderRadius: 12,
                padding: "12px 16px",
                marginBottom: 12,
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                WebkitTapHighlightColor: "rgba(255,255,255,0.1)",
              }}
            >
              <div>
                <span style={{ fontWeight: 600 }}>{label}</span>
                <span style={{ marginLeft: 8, color: "#666", fontSize: 12, fontFamily: "monospace" }}>
                  {scheme}
                </span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: statusColor }}>
                {statusText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
