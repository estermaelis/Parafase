"use client";

type Mode = "standard" | "skripsi" | "creative";

interface ModeSelectorProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  disabled?: boolean;
}

const modes: {
  value: Mode;
  label: string;
  description: string;
  icon: string;
  color: string;
}[] = [
  {
    value: "standard",
    label: "Normal",
    description: "Makalah & Tugas",
    icon: "✦",
    color: "from-violet-500 to-purple-500",
  },
  {
    value: "skripsi",
    label: "Skripsi/Makalah",
    description: "Skripsi & Jurnal",
    icon: "◈",
    color: "from-blue-500 to-indigo-500",
  },
  {
    value: "creative",
    label: "Gen z (Kreatif)",
    description: "Esai & Artikel",
    icon: "✧",
    color: "from-cyan-500 to-teal-500",
  },
];

export default function ModeSelector({
  mode,
  onChange,
  disabled,
}: ModeSelectorProps) {
  return (
    <div className="flex gap-2">
      {modes.map((m) => (
        <button
          key={m.value}
          id={`mode-${m.value}`}
          onClick={() => onChange(m.value)}
          disabled={disabled}
          title={m.description}
          className={`
            relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium
            transition-all duration-300 cursor-pointer select-none
            ${
              mode === m.value
                ? `bg-gradient-to-r ${m.color} text-white shadow-lg shadow-violet-500/15`
                : "bg-navy-800/60 text-navy-400 hover:text-navy-200 hover:bg-navy-700/60 border border-navy-700/50"
            }
            ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          <span className="text-xs">{m.icon}</span>
          {m.label}
        </button>
      ))}
    </div>
  );
}
