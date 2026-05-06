"use client";

import { useState, useRef } from "react";

const APPS = [
  { label: "Twitter / X", scheme: "twitter://" },
  { label: "Instagram", scheme: "instagram://" },
  { label: "Spotify", scheme: "spotify://" },
  { label: "YouTube", scheme: "youtube://" },
  { label: "LinkedIn", scheme: "linkedin://" },
  { label: "Slack", scheme: "slack://" },
];

type Result = "checking" | "installed" | "not_installed";

export default function IframeTest() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) =>
    setLog((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);

  const check = (scheme: string) => {
    if (busy) return;
    setBusy(true);
    setResults((prev) => ({ ...prev, [scheme]: "checking" }));
    addLog(`Checking ${scheme}...`);

    let resolved = false;

    const done = (result: "installed" | "not_installed") => {
      if (resolved) return;
      resolved = true;
      cleanup();
      addLog(`Result: ${scheme} → ${result}`);
      setResults((prev) => ({ ...prev, [scheme]: result }));
      setBusy(false);
    };

    const onVisChange = () => {
      if (document.hidden) {
        addLog("visibilitychange: hidden");
        done("installed");
      }
    };
    const onBlur = () => {
      addLog("blur event fired");
      done("installed");
    };

    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("blur", onBlur);

    const timer = setTimeout(() => {
      addLog("Timeout — no app response");
      done("not_installed");
    }, 2500);

    const cleanup = () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("blur", onBlur);
    };

    // Technique: set iframe.src directly to the scheme (no sandbox)
    // The detection listeners stay on the parent page
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.src = scheme;
    document.body.appendChild(iframe);
    addLog(`Created iframe with src=${scheme}`);

    setTimeout(() => {
      iframe.remove();
      addLog("Removed iframe");
    }, 3000);
  };

  return (
    <div ref={containerRef} style={{ minHeight: "100vh", background: "#0a0a0a", color: "white", padding: 24 }}>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 8 }}>
          Iframe Deep Link Test
        </h1>
        <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>
          Sets iframe.src directly to the URL scheme. Detection listeners on parent page.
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

        {/* Debug log */}
        <div style={{
          marginTop: 24,
          background: "#111",
          border: "1px solid #222",
          borderRadius: 8,
          padding: 16,
        }}>
          <h3 style={{ fontSize: 12, color: "#666", marginBottom: 8, textTransform: "uppercase" }}>
            Debug Log
          </h3>
          {log.length === 0 ? (
            <p style={{ fontSize: 12, color: "#444" }}>No events yet...</p>
          ) : (
            log.map((entry, i) => (
              <p key={i} style={{ fontSize: 12, color: "#888", fontFamily: "monospace", margin: "4px 0" }}>
                {entry}
              </p>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
