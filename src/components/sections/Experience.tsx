"use client";

import { motion } from "framer-motion";
import { experience } from "@/lib/data";

export default function Experience() {
  return (
    <section id="experience" className="py-20 md:py-32 px-4 max-w-4xl mx-auto">
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center font-mono text-purple-400 mb-4 tracking-widest text-sm uppercase"
      >
        Career Path
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl md:text-5xl font-bold mb-16 text-center"
      >
        Professional Experience
      </motion.h2>

      <div className="relative border-l border-white/10 ml-4 md:ml-0 space-y-16">
        {experience.map((job, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className="relative pl-8 md:pl-16"
          >
            {/* Timeline Dot */}
            <div className="absolute left-[-5px] top-2 w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-purple-500/20" />

            <div className="flex flex-col md:flex-row md:items-baseline md:justify-between mb-4">
              <h3 className="text-2xl font-bold text-white mb-1 md:mb-0">
                {job.role}
              </h3>
              <span className="font-mono text-sm text-white/40">
                {job.period}
              </span>
            </div>

            <h4 className="text-lg text-purple-300 font-medium mb-4">
              {job.company}
            </h4>
            <p className="text-white/60 leading-relaxed text-sm md:text-base">
              {job.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
