"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { personalData, skills } from "@/lib/data";
import { clsx } from "clsx";
import { MapPin, GraduationCap, Cpu, Code2 } from "lucide-react";

const LogoMap: Record<string, string> = {
  "Next.js": "/nextjs.svg",
  React: "/react.svg",
  "Tailwind CSS": "/tailwindcss.svg",
  "SAP S/4HANA": "/sap.svg",
  Odoo: "/odoo.svg",
  MySQL: "/mysql.svg",
  Oracle: "/oracle.svg",
  PostgreSQL: "/postgresql.svg",
  Pandas: "/Pandas.svg",
};

const BentoCard = ({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.5, delay }}
    className={clsx(
      "relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8 hover:bg-white/10 transition-colors duration-300",
      className,
    )}
  >
    {children}
  </motion.div>
);

export default function About() {
  return (
    <section id="about" className="py-20 md:py-32 px-4 max-w-7xl mx-auto">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-3xl md:text-5xl font-bold mb-12 text-center"
      >
        Who am I?
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[300px]">
        {/* Profile Card - Large */}
        <BentoCard className="md:col-span-2 lg:col-span-2 row-span-1 md:row-span-2 flex flex-col justify-between group relative overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/my-photo.JPG"
              alt="Sergius Aiko"
              fill
              className="object-cover opacity-20 group-hover:opacity-50 transition-all duration-500 grayscale group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black via-black/80 to-transparent" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4 text-purple-300">
              <GraduationCap size={24} />
              <span className="font-mono text-sm tracking-wider uppercase">
                Education
              </span>
            </div>
            <h3 className="text-2xl font-bold mb-2">
              {personalData.education[0].institution}
            </h3>
            <p className="text-white/60">{personalData.education[0].degree}</p>
          </div>
          <div className="relative z-10 mt-auto">
            <div className="text-5xl font-bold text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-400">
              {personalData.education[0].gpa}
            </div>
            <p className="text-sm text-white/40 mt-1 uppercase tracking-widest">
              GPA
            </p>
          </div>

          {/* Decorative */}
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity">
            <Code2 size={120} />
          </div>
        </BentoCard>

        {/* Stack Card - Tall */}
        <BentoCard
          className="md:col-span-1 row-span-1 md:row-span-2 flex flex-col"
          delay={0.1}
        >
          <div className="flex items-center gap-3 mb-6 text-blue-300">
            <Cpu size={24} />
            <span className="font-mono text-sm tracking-wider uppercase">
              Tech Stack
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {skills.map((skill, i) => {
              const logoSrc = LogoMap[skill];
              return (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-white/10 border border-white/5 hover:bg-white/20 transition-colors cursor-default group/skill"
                >
                  <div className="relative w-10 h-10 mb-2 transition-transform duration-300 group-hover/skill:scale-110">
                    {logoSrc ? (
                      <Image
                        src={logoSrc}
                        alt={skill}
                        fill
                        className="object-contain"
                      />
                    ) : (
                      <Cpu size={32} className="text-blue-300" />
                    )}
                  </div>
                  <span className="text-xs text-center font-medium text-white/80">
                    {skill}
                  </span>
                </div>
              );
            })}
          </div>
        </BentoCard>

        {/* Location Card */}
        <BentoCard
          className="md:col-span-1 lg:col-span-1 flex flex-col justify-center items-center text-center bg-linear-to-br from-white/5 to-blue-900/20"
          delay={0.2}
        >
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4 animate-pulse">
            <MapPin size={32} className="text-blue-400" />
          </div>
          <h3 className="text-xl font-bold">{personalData.location}</h3>
          <p className="text-white/60 text-sm mt-2">Based in Indonesia</p>
        </BentoCard>

        {/* Vibe Card */}
        <BentoCard
          className="md:col-span-1 lg:col-span-1 flex flex-col justify-center"
          delay={0.3}
        >
          <h3 className="text-xl font-bold text-white/90 leading-tight">
            &quot;{personalData.about.title}&quot;
          </h3>
          <p className="text-white/60 mt-4 text-sm leading-relaxed line-clamp-4">
            {personalData.about.description}
          </p>
        </BentoCard>
      </div>
    </section>
  );
}
