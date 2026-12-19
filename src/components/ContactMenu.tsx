"use client";

import { useEffect, useRef, useState } from "react";
import { person } from "@/lib/data";
import Icon from "./Icon";
import "./contact-menu.css";

const short = (url: string) => url.replace(/^https:\/\/(www\.)?|\/$/g, "");

/** The ways to reach me, behind one button in every top bar. It also opens without JavaScript. */
export default function ContactMenu({ icon }: { icon?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!menu.current!.contains(e.target as Node)) menu.current!.open = false;
    };
    addEventListener("pointerdown", onDown);
    return () => removeEventListener("pointerdown", onDown);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
    } catch {
      // the browser said no: the address is right above, ready to be selected
    }
  }

  return (
    <details
      ref={menu}
      className="contact"
      onToggle={() => setCopied(false)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !menu.current!.open) return;
        e.stopPropagation(); // Escape would also close a window of AikoOS
        menu.current!.open = false;
        menu.current!.querySelector("summary")!.focus();
      }}
    >
      <summary>
        {icon && <Icon name="mail" />}
        Contact
      </summary>
      <div>
        <a href={`mailto:${person.email}`}>
          <Icon name="mail" />
          <span>
            <b>Email</b>
            {person.email}
          </span>
        </a>
        <a href={person.linkedin} target="_blank">
          <Icon name="linkedin" />
          <span>
            <b>LinkedIn</b>
            {short(person.linkedin)}
          </span>
        </a>
        <a href={person.github} target="_blank">
          <Icon name="github" />
          <span>
            <b>GitHub</b>
            {short(person.github)}
          </span>
        </a>
        <button onClick={copy}>
          <Icon name={copied ? "check" : "copy"} />
          <span aria-live="polite">
            {copied ? "Email address copied" : "Copy my email address"}
          </span>
        </button>
      </div>
    </details>
  );
}
