"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-6xl md:text-9xl font-bold bg-clip-text text-transparent bg-linear-to-b from-white via-white to-white/10 mb-4">
          404
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-6"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-white">
          Page Not Found
        </h2>
        <p className="text-white/60 max-w-md mx-auto">
          The page you are looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        <div className="pt-8">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 rounded-full bg-white text-black font-medium hover:scale-105 transition-transform active:scale-95"
          >
            Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
