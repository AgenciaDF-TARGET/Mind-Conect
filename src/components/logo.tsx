import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2 text-primary font-bold", className)}>
      <svg
        className="h-10 w-auto"
        viewBox="0 0 200 50"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M63.3,13.84v10.59c0,1.38-0.81,2.1-2.1,2.1H50.85v-2.1h9.46c0.55,0,0.81-0.28,0.81-0.81V13.84 c0-0.53-0.26-0.81-0.81-0.81H43.1v12.69h-2.1V13.03H30.65c-0.55,0-0.81,0.28-0.81,0.81v10.59c0,0.53,0.26,0.81,0.81,0.81h9.46v2.1 H29.84c-1.29,0-2.1-0.72-2.1-2.1V13.84c0-2.61,1.86-4.14,4.52-4.14h18.26c2.66,0,4.52,1.53,4.52,4.14v0.02Z"/>
        <text x="5" y="45" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="bold" fill="currentColor">MIND CONNECT</text>
      </svg>
    </Link>
  );
}
