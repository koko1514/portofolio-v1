"use client";

import { motion } from "framer-motion";
import { projects } from "@/lib/data";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

export default function Projects() {
  return (
    <section
      id="projects"
      className="py-20 md:py-32 px-6 w-full max-w-[1920px] mx-auto"
    >
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center font-mono text-purple-400 mb-4 tracking-widest text-sm uppercase"
      >
        Selected Works
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl md:text-5xl font-bold mb-16 text-center"
      >
        Featured Projects
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group relative h-[450px] md:h-[500px] rounded-3xl overflow-hidden bg-white/5 border border-white/10"
          >
            {/* Background Image */}
            <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
              <div className="absolute inset-0 bg-black/40 z-10" />
              <Image
                src={project.image || "/window.svg"}
                alt={project.title}
                fill
                className="object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-500"
              />
            </div>

            {/* Hover Reveal Gradient */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-linear-to-t from-black/90 via-black/50 to-transparent z-20" />
            <div className="absolute inset-0 p-8 flex flex-col justify-end transform transition-transform duration-500 z-30">
              <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-purple-400 text-xs md:text-sm font-mono tracking-wider uppercase mb-2 block">
                    {project.category}
                  </span>
                  <ArrowUpRight className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>

                <h3 className="text-2xl md:text-3xl font-bold mb-2 text-white group-hover:text-purple-100 transition-colors">
                  {project.title}
                </h3>

                <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-500">
                  <p className="text-white/70 text-sm md:text-base mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-200">
                    {project.stack.map((tech, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 text-xs rounded-md bg-white/10 text-white/90 border border-white/5"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
