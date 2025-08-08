import { Link2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2 text-primary font-bold", className)}>
      <Link2 className="h-7 w-7" />
      <span className="text-2xl tracking-tight">ConectaMente</span>
    </Link>
  );
}
