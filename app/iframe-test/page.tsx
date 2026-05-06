"use client";

import { useState, useEffect, useRef } from "react";

const APPS = [
  { label: "Twitter / X", scheme: "twitter://" },
  { label: "Instagram", scheme: "instagram://" },
  { label: "Spotify", scheme: "spotify://" },
  { label: "YouTube", scheme: "youtube://" },
  { label: "LinkedIn", scheme: "linkedin://" },
  { label: "Slack", scheme: "slack://" },
];

type Result = "checking" | "installed" | "not_installed" | "error";

export default function IframeTest() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [log, setLog] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [busy, setBusy] = useState(false);

  const addLog = (msg: string) =>
    setLog((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);

  // Listen for postMessage from iframe
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "detect-result") {
        addLog(`iframe result: ${e.data.scheme} → ${e.data.status}`);
        if (e.data.scheme) {
          setResults((prev) => ({ ...prev, [e.data.scheme]: e.data.status }));
        }
        setBusy(false);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const check = (scheme: string) => {
    if (busy) return;
    setBusy(true);
    setResults((prev) => ({ ...prev, [scheme]: "checking" }));
    addLog(`Checking ${scheme} via iframe...`);

    // Load the detect page inside the hidden iframe
    if (iframeRef.current) {
      iframeRef.current.src = `/detect?scheme=${encodeURIComponent(scheme)}`;
    }

    // Fallback timeout in case iframe never responds
    setTimeout(() => {
      setBusy(false);
      setResults((prev) => {
        if (prev[scheme] === "checking") {
          addLog(`Fallback timeout for ${scheme} — no response from iframe`);
          return { ...prev, [scheme]: "not_installed" };
        }
        return prev;
      });
    }, 4000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "white", padding: 24 }}>
      <div style={{ maxWidth: 400, margin: "0 auto" }}>
        <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 8 }}>
          Iframe Deep Link Test
        </h1>
        <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>
          Detection runs inside a hidden iframe. Tap to test.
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
          } else if (status === "error") {
            borderColor = "#666";
            bgColor = "#111";
            statusText = "Error";
            statusColor = "#999";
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

        {/* Hidden iframe */}
        <iframe
          ref={iframeRef}
          style={{ display: "none", width: 0, height: 0 }}
          sandbox="allow-scripts allow-same-origin allow-top-navigation"
        />
      </div>
    </div>
  );
}
