"use client";

import React from "react";
import { motion } from "framer-motion";

export default function DotSpinnerSVG({className}:any) {
  const petals = Array.from({ length: 10 });

  return (
    <motion.svg
      width="60"
      height="60"
      viewBox="0 0 60 60"
      className={`text-[#DB7F2D]`}
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
    >
      {petals.map((_, i) => {
        const angle = (360 / petals.length) * i;
        const radians = (angle * Math.PI) / 180;

        const radius = 18;
        const cx = 30 + Math.sin(radians) * radius;
        const cy = 30 - Math.cos(radians) * radius;

        return (
          <motion.ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx="3"
            ry="6"
            fill={className?className:"#DB7F2D"}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{
              repeat: Infinity,
              duration: 1.2,
              ease: "easeInOut",
              delay: i * 0.2,
            }}
            transform={`rotate(${angle}, ${cx}, ${cy})`}
          />
        );
      })}
    </motion.svg>
  );
}
