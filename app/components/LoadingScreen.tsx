"use client";

import { motion } from "framer-motion";

export default function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black overflow-hidden"
    >
      {/* Background Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-purple-700/30 blur-[150px]" />

      {/* Logo */}
      <motion.h1
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-5xl font-bold text-white tracking-[8px]"
      >
        RATNADIP ROY
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-4 text-purple-400 text-lg"
      >
        Cloud Computing & Generative AI
      </motion.p>

      {/* Loading Bar */}
      <div className="mt-10 w-[300px] h-2 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2 }}
          className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500"
        />
      </div>

      {/* Loading Text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: 1,
        }}
        className="mt-6 text-gray-300"
      >
        Initializing Portfolio.....
      </motion.p>

      {/* Percentage */}
      <motion.p
        animate={{
          opacity: [0, 1, 0.5, 1],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
        }}
        className="mt-3 text-purple-400 font-semibold"
      >
        Loading....
      </motion.p>
    </motion.div>
  );
}