"use client";

import { useEffect } from "react";

export default function Detect() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scheme = params.get("scheme");
    if (!scheme) {
      window.parent.postMessage({ type: "detect-result", status: "error", reason: "no scheme" }, "*");
      return;
    }

    let resolved = false;

    const done = (installed: boolean) => {
      if (resolved) return;
      resolved = true;
      cleanup();
      window.parent.postMessage(
        { type: "detect-result", scheme, status: installed ? "installed" : "not_installed" },
        "*"
      );
    };

    const onVisChange = () => {
      if (document.hidden) done(true);
    };
    const onBlur = () => done(true);

    document.addEventListener("visibilitychange", onVisChange);
    window.addEventListener("blur", onBlur);

    const timer = setTimeout(() => done(false), 2500);

    const cleanup = () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("blur", onBlur);
    };

    // Try multiple techniques from inside the iframe
    // 1. window.location
    window.location.href = scheme;

    // 2. Also try creating an anchor click
    const a = document.createElement("a");
    a.href = scheme;
    a.click();
  }, []);

  return null;
}
