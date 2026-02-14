"use client";

import { motion } from "framer-motion";
import { personalData } from "@/lib/data";
import { Github, Linkedin, Mail } from "lucide-react";

export default function Contact() {
  return (
    <section
      id="contact"
      className="py-20 md:py-32 px-4 max-w-4xl mx-auto text-center"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="bg-linear-to-br from-white/5 to-white/0 rounded-3xl p-8 md:p-16 border border-white/10"
      >
        <h2 className="text-3xl md:text-5xl font-bold mb-6">
          Get in Touch with Me
        </h2>
        <p className="text-white/60 mb-10 max-w-xl mx-auto">
          Interested in discussing a project or just want to say hi? Drop me an
          email or connect on social media.
        </p>

        <div className="flex flex-col items-center gap-6">
          <a
            href={`mailto:${personalData.socials.email}`}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black rounded-full font-bold hover:scale-105 transition-transform active:scale-95"
          >
            <Mail size={20} />
            <span>Say Hello</span>
          </a>

          <div className="flex gap-6 mt-4">
            <a
              href={personalData.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors"
            >
              <Github size={24} />
              <span className="sr-only">GitHub</span>
            </a>
            <a
              href={personalData.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-blue-400 transition-colors"
            >
              <Linkedin size={24} />
              <span className="sr-only">LinkedIn</span>
            </a>
          </div>
        </div>
      </motion.div>

      <footer className="mt-20 text-white/20 text-sm font-mono">
        <p>
          &copy; {new Date().getFullYear()} {personalData.name}. All rights
          reserved.
        </p>
        <p className="mt-2 text-xs">Designed & Engineered by Sergius Aiko.</p>
      </footer>
    </section>
  );
}
