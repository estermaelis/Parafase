"use client";

import { useState, useEffect, useCallback } from "react";
import Header from "@/components/Header";
import ParaphraseWorkspace from "@/components/ParaphraseWorkspace";
import HistoryPanel from "@/components/HistoryPanel";

interface HistoryItem {
  text: string;
  mode: string;
  result: string;
  timestamp: number;
}

const HISTORY_KEY = "parafrase-history";
const MAX_HISTORY = 3;

export default function Home() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [workspaceKey, setWorkspaceKey] = useState(0);
  const [initialText, setInitialText] = useState("");
  const [initialMode, setInitialMode] = useState<
    "standard" | "skripsi" | "creative"
  >("standard");

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Save history to localStorage
  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleComplete = useCallback(
    (text: string, mode: string, result: string) => {
      const newItem: HistoryItem = {
        text,
        mode,
        result,
        timestamp: Date.now(),
      };
      setHistory((prev) => {
        const updated = [newItem, ...prev].slice(0, MAX_HISTORY);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    },
    []
  );

  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setInitialText(item.text);
    setInitialMode(item.mode as "standard" | "skripsi" | "creative");
    setWorkspaceKey((k) => k + 1); // Force re-mount
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleClearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Ambient Glow Effects */}
      <div
        className="ambient-glow"
        style={{
          background: "radial-gradient(circle, #8b5cf6, transparent)",
          top: "-200px",
          left: "-200px",
        }}
      />
      <div
        className="ambient-glow"
        style={{
          background: "radial-gradient(circle, #3b82f6, transparent)",
          bottom: "-200px",
          right: "-200px",
        }}
      />
      <div
        className="ambient-glow"
        style={{
          background: "radial-gradient(circle, #06b6d4, transparent)",
          top: "40%",
          right: "10%",
          width: "300px",
          height: "300px",
          opacity: "0.08",
        }}
      />

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 pb-12">
        <ParaphraseWorkspace
          key={workspaceKey}
          onComplete={handleComplete}
          initialText={initialText}
          initialMode={initialMode}
        />

        {/* History Section */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 mt-8">
          <HistoryPanel
            history={history}
            onSelect={handleSelectHistory}
            onClear={handleClearHistory}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center border-t border-navy-800/50">
        <p className="text-xs text-navy-600">
          Powered by{" "}
          <span className="gradient-text font-medium">Ihza Viuuuyyy</span>

        </p>
      </footer>
    </div>
  );
}
