"use client";
import React, { useState, useEffect } from "react";
const banners = [
  "/banner1.png",
];

const BannerSlider = () => {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrent((c) => (c === banners.length - 1 ? 0 : c + 1));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, []);

  return (
    <div className="flex flex-col items-center w-full mx-auto">
      <div className="relative w-full rounded-xl overflow-hidden md:shadow-lg">
        <img
          src={banners[current]}
          alt={`Banner ${current + 1}`}
          className="w-full sm:hidden lg:block  md:h-[260px]   "
        />
          <img
          src="/bannermobile.svg"
          alt={`Banner ${current + 1}`}
          className="w-full lg:hidden sm:block  md:h-[260px]   "
        />
      </div>
      <div className="mt-4 flex gap-2">
        {banners.map((_, idx) => (
          <button
            key={idx}
            className={`w-3 h-3 rounded-full ${
              idx === current ? "bg-[#DB7F2D]" : "bg-gray-300"
            }`}
            onClick={() => setCurrent(idx)}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;
