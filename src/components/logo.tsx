import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={cn("w-auto h-10", className)}
      viewBox="0 0 200 50"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: "currentColor", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "currentColor", stopOpacity: 0.8 }} />
        </linearGradient>
      </defs>
      <path d="M10 25 C 15 10, 35 10, 40 25 C 45 40, 65 40, 70 25 C 75 10, 95 10, 100 25" stroke="url(#grad1)" strokeWidth="3" fill="none" />
      <text x="110" y="35" fontFamily="Inter, sans-serif" fontSize="24" fill="currentColor" fontWeight="bold">Mente</text>
    </svg>
  );
}
