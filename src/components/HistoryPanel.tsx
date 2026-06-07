"use client";

interface HistoryItem {
  text: string;
  mode: string;
  result: string;
  timestamp: number;
}

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export default function HistoryPanel({
  history,
  onSelect,
  onClear,
}: HistoryPanelProps) {
  if (history.length === 0) return null;

  const modeColors: Record<string, string> = {
    standard: "text-violet-400 bg-violet-500/10",
    formal: "text-blue-400 bg-blue-500/10",
    creative: "text-cyan-400 bg-cyan-500/10",
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="glass-card p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-navy-300 flex items-center gap-2">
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
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Riwayat
        </h3>
        <button
          id="clear-history-btn"
          onClick={onClear}
          className="text-xs text-navy-500 hover:text-red-400 transition-colors cursor-pointer"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2">
        {history.map((item, i) => (
          <button
            key={item.timestamp}
            id={`history-item-${i}`}
            onClick={() => onSelect(item)}
            className="w-full text-left p-3 rounded-xl bg-navy-900/40 hover:bg-navy-800/60 border border-navy-700/30 hover:border-navy-600/40 transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span
                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                  modeColors[item.mode] || "text-navy-400"
                }`}
              >
                {item.mode}
              </span>
              <span className="text-[10px] text-navy-600">
                {formatTime(item.timestamp)}
              </span>
            </div>
            <p className="text-xs text-navy-400 line-clamp-2 group-hover:text-navy-300 transition-colors leading-relaxed">
              {item.text}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
