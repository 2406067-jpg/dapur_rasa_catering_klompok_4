"use client";

import { useState } from "react";

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#f5efe6'/>
        <stop offset='100%' stop-color='#e7dccb'/>
      </linearGradient>
    </defs>
    <rect width='800' height='600' fill='url(#g)'/>
    <circle cx='400' cy='250' r='86' fill='#d6c7ae'/>
    <path d='M340 270c18 28 42 42 60 42s42-14 60-42' fill='none' stroke='#8a6a43' stroke-width='10' stroke-linecap='round'/>
    <circle cx='370' cy='235' r='8' fill='#8a6a43'/>
    <circle cx='430' cy='235' r='8' fill='#8a6a43'/>
    <text x='400' y='390' text-anchor='middle' font-family='Georgia, serif' font-size='34' fill='#7c5a36'>Foto menu belum tersedia</text>
    <text x='400' y='430' text-anchor='middle' font-family='Arial, sans-serif' font-size='20' fill='#8a7a66'>Dapur Rasa Catering</text>
  </svg>`);

export function SafeImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = !src || failedSrc === src ? FALLBACK_IMAGE : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (src) setFailedSrc(src);
      }}
    />
  );
}
