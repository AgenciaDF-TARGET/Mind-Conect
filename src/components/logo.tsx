import { cn } from "@/lib/utils";
import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="https://vui.unsplash.com/resize?height=256&quality=60&type=auto&url=https%3A%2F%2Fsearched-images.s3.us-west-2.amazonaws.com%2F65519bd7-10f2-4f77-971b-4db2ce09eafe%3FX-Amz-Algorithm%3DAWS4-HMAC-SHA256%26X-Amz-Credential%3DAKIAQ4GRIA4QZE4I5HUY%252F20250821%252Fus-west-2%252Fs3%252Faws4_request%26X-Amz-Date%3D20250821T222906Z%26X-Amz-Expires%3D86400%26X-Amz-SignedHeaders%3Dhost%26X-Amz-Signature%3D971fc955f9174a004c3f7b56aed35d49520ac513ea6d64cfc0bf9ca472f0b4b4&sign=T0EmHlFzn1GSx3QU2g9cN9-yK7czSBiA75PAoUOu8Wg"
      alt="Mind Connect Logo"
      width={160}
      height={40}
      className={cn("w-auto h-10", className)}
      priority
      unoptimized
    />
  );
}
