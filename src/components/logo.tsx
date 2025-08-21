import { cn } from "@/lib/utils";
import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="https://i.imgur.com/223G3A5.png"
      alt="Mind Connect Logo"
      width={160}
      height={40}
      className={cn("w-auto h-10", className)}
      priority
    />
  );
}
