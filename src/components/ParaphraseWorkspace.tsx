"use client";

import { useState, useCallback } from "react";
import ModeSelector from "./ModeSelector";
import WordCount from "./WordCount";

type Mode = "standard" | "skripsi" | "creative";

interface ParaphraseWorkspaceProps {
  onComplete: (text: string, mode: string, result: string) => void;
  initialText?: string;
  initialMode?: Mode;
}

export default function ParaphraseWorkspace({
  onComplete,
  initialText = "",
  initialMode = "standard",
}: ParaphraseWorkspaceProps) {
  const [inputText, setInputText] = useState(initialText);
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<Mode>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const inputWordCount = inputText.trim()
    ? inputText.trim().split(/\s+/).length
    : 0;
  const outputWordCount = outputText.trim()
    ? outputText.trim().split(/\s+/).length
    : 0;

  const showToast = useCallback(
    (message: string, type: "success" | "error") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 2500);
    },
    []
  );

  const handleParaphrase = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to paraphrase.");
      return;
    }

    setLoading(true);
    setError("");
    setOutputText("");

    try {
      const res = await fetch("/api/paraphrase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText.trim(), mode }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to paraphrase text.");
      }

      setOutputText(data.result);
      onComplete(inputText.trim(), mode, data.result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      showToast("Copied to clipboard!", "success");
    } catch {
      showToast("Failed to copy.", "error");
    }
  };

  // Add state for file extracting
  const [extracting, setExtracting] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast("File is too large. Max 5MB.", "error");
      return;
    }

    setExtracting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });

      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to extract text from file.");
        }
        setInputText(data.text);
        showToast("File text extracted successfully!", "success");
      } else {
        const errorHtml = await res.text();
        throw new Error("Server returned an unexpected error page. Ensure backend code is not crashing: " + res.status);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setError(message);
      showToast(message, "error");
    } finally {
      setExtracting(false);
      // Reset input value so same file can be uploaded again if needed
      e.target.value = "";
    }
  };

  const handleClear = () => {
    setInputText("");
    setOutputText("");
    setError("");
  };

  return (
    <>
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6 animate-slide-up">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <ModeSelector mode={mode} onChange={setMode} disabled={loading} />
          <div className="flex gap-2">
            {inputText && (
              <button
                id="clear-btn"
                onClick={handleClear}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-navy-800/60 text-navy-400 hover:text-navy-200 hover:bg-navy-700/60 border border-navy-700/50 transition-all duration-300 cursor-pointer disabled:opacity-50"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
                Clear
              </button>
            )}
            <button
              id="paraphrase-btn"
              onClick={handleParaphrase}
              disabled={loading || !inputText.trim()}
              className="gradient-btn flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12 7-7 7 7" />
                    <path d="M12 19V5" />
                  </svg>
                  Paraphrase
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-bounce-in">
            <div className="flex items-start gap-2">
              <svg
                className="w-4 h-4 mt-0.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Main Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Input Panel */}
          <div className="glass-card-strong p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-navy-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-500" />
                Input
              </h2>
              <div className="flex items-center gap-3">
                <WordCount count={inputWordCount} />
                
                {/* Upload Document Button */}
                <div className="relative">
                  <input
                    type="file"
                    id="file-upload"
                    accept=".txt,.pdf,.docx"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={extracting || loading}
                  />
                  <label
                    htmlFor="file-upload"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-violet-400 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 transition-all duration-200 ${
                      extracting || loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    {extracting ? (
                      <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" x2="12" y1="3" y2="15" />
                      </svg>
                    )}
                    Upload Doc
                  </label>
                </div>
              </div>
            </div>
            <textarea
              id="input-textarea"
              className="custom-textarea flex-1 min-h-[300px] md:min-h-[400px]"
              placeholder="Paste teks lu kesini"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading || extracting}
              spellCheck={false}
              data-gramm="false"
            />
          </div>

          {/* Output Panel */}
          <div className="glass-card-strong p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-navy-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                Output
              </h2>
              <div className="flex items-center gap-3">
                <WordCount count={outputWordCount} />
                {outputText && (
                  <button
                    id="copy-btn"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all duration-200 cursor-pointer"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect
                        width="14"
                        height="14"
                        x="8"
                        y="8"
                        rx="2"
                        ry="2"
                      />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                    Copy
                  </button>
                )}
              </div>
            </div>

            <div className="custom-textarea flex-1 min-h-[300px] md:min-h-[400px] overflow-auto whitespace-pre-wrap">
              {loading ? (
                <div className="space-y-3 py-2">
                  <div className="h-4 rounded-lg shimmer-bg w-full" />
                  <div className="h-4 rounded-lg shimmer-bg w-11/12" />
                  <div className="h-4 rounded-lg shimmer-bg w-10/12" />
                  <div className="h-4 rounded-lg shimmer-bg w-full" />
                  <div className="h-4 rounded-lg shimmer-bg w-9/12" />
                  <div className="h-4 rounded-lg shimmer-bg w-11/12" />
                  <div className="h-4 rounded-lg shimmer-bg w-7/12" />
                </div>
              ) : outputText ? (
                <div className="leading-relaxed space-y-4">
                  {outputText.split(/\n\s*\n/).map((para, i) => (
                    <p key={i}>{para.trim()}</p>
                  ))}
                </div>
              ) : (
                <p className="text-navy-600 italic">
                  Hasilnya nanti dimari
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`toast ${
            toast.type === "success" ? "toast-success" : "toast-error"
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}
