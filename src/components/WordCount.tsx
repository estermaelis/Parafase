"use client";

interface WordCountProps {
  count: number;
  label?: string;
}

export default function WordCount({ count, label = "words" }: WordCountProps) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-navy-500 font-medium tabular-nums">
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
        <path d="M4 7V4h16v3" />
        <path d="M9 20h6" />
        <path d="M12 4v16" />
      </svg>
      {count.toLocaleString()} {label}
    </span>
  );
}
