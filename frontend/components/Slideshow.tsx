"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

const slides = [
  "/slides/slides (1).jpg",
  "/slides/slides (2).jpg",
  "/slides/slides (3).jpg",
  "/slides/slides (4).jpg",
  "/slides/slides (5).jpg",
];

export default function Slideshow() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      {slides.map((src, index) => (
        <div
          key={src}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={src}
            alt={`Slide ${index + 1}`}
            fill
            className="object-cover"
            priority={index === 0}
          />
          {/* Subtle overlay to ensure text readability */}
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]"></div>
        </div>
      ))}
    </div>
  );
}
