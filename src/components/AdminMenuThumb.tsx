"use client";
import { SafeImage } from "./SafeImage";

export function AdminMenuThumb({ src, alt }: { src: string; alt: string }) {
  return <SafeImage src={src} alt={alt} className="h-20 w-24 rounded-lg object-cover bg-stone-100 flex-none" />;
}
