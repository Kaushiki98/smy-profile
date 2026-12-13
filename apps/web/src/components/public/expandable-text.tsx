"use client";

import { useEffect, useRef, useState } from "react";

// Shows three lines, with a Read more button only when the text is actually cut off.
export function ExpandableText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      if (!open) setCut(node.scrollHeight > node.clientHeight + 1);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [text, open]);

  return (
    <div className="flex-1">
      <p ref={ref} className={`text-sm leading-6 text-mute ${open ? "" : "line-clamp-3"}`}>
        {text}
      </p>
      {cut || open ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="mt-2 inline-flex min-h-8 items-center text-sm font-medium text-gold-ink underline-offset-4 hover:underline"
        >
          {open ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
}
