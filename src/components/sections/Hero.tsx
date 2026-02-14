"use client";

import { useRef } from "react";
import {
  motion,
  useSpring,
  useMotionValue,
  useMotionTemplate,
} from "framer-motion";
import { personalData } from "@/lib/data";

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);

  // Mouse movement effect for the background
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: React.MouseEvent) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - left) / width;
    const y = (clientY - top) / height;

    mouseX.set(x);
    mouseY.set(y);
  }

  const backgroundX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const backgroundY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  const gradientStyle = useMotionTemplate`
    radial-gradient(
      600px circle at ${backgroundX.get() * 100}% ${backgroundY.get() * 100}%, 
      rgba(255, 255, 255, 0.06), 
      transparent 80%
    )
  `;

  return (
    <section
      ref={ref}
      onMouseMove={handleMouseMove}
      className="relative flex flex-col items-center justify-center min-h-screen w-full overflow-hidden px-4 pt-20"
    >
      {/* Interactive Background */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: gradientStyle }}
      />

      {/* Abstract 3D Element (Simulated with CSS & Motion) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/20 blur-[100px] rounded-full mix-blend-screen opacity-50 z-0" />
      <div className="absolute top-1/4 left-1/3 w-[400px] h-[400px] bg-blue-900/10 blur-[80px] rounded-full mix-blend-screen opacity-30 z-0" />

      <div className="z-10 flex flex-col items-center text-center max-w-4xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2.8, ease: [0.16, 1, 0.3, 1] }} // Delay accounts for preloader
          className="relative"
        >
          <h2 className="text-sm md:text-lg font-mono text-white/60 tracking-widest uppercase mb-4 border border-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm inline-block">
            {personalData.role}
          </h2>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 3, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl md:text-8xl font-bold tracking-tighter leading-[0.9] bg-clip-text text-transparent bg-linear-to-b from-white via-white to-white/50"
        >
          Bridging ERP Systems <br className="hidden md:block" /> with Modern
          Web.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 3.4 }}
          className="text-lg md:text-xl text-white/60 max-w-2xl leading-relaxed"
        >
          Hi, I&apos;m{" "}
          <span className="text-white font-medium">{personalData.name}</span>. A
          Data Analysis & ERP Enthusiast building scalable web solutions that
          work as good as they look.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 3.6 }}
          className="flex flex-col sm:flex-row gap-4 pt-8"
        >
          <a
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("projects")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="group relative px-6 py-3 rounded-lg overflow-hidden bg-white text-black font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span className="relative z-10">View Works</span>
            <div className="absolute inset-0 bg-linear-to-r from-gray-200 to-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("contact")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            className="px-6 py-3 rounded-lg border border-white/20 text-white font-medium hover:bg-white/10 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Contact Me
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 4, duration: 1 }}
        className="absolute bottom-10 animate-bounce"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-white/40"
        >
          <path d="M12 5v14M19 12l-7 7-7-7" />
        </svg>
      </motion.div>
    </section>
  );
}
