"use client";

import Image from "next/image";

// Ensure this interface matches what you put in page.tsx
interface ClientImageProps {
  src: string;
}

export default function ClientImage({ src }: ClientImageProps) {
  return (
    <Image
      priority // Optional: if this is a large hero image
      alt="Description"
      height={600}
      src={src}
      width={1200}
    />
  );
}
