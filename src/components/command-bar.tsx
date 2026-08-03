"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

/**
 * The persistent HUD bar — design.md §6. Collapsed to a single line at the
 * bottom of every page; ⌘K, Ctrl+K, or `/` opens it.
 *
 * This module is deliberately tiny. The palette and minisearch load only once
 * the bar is first opened, so the search feature costs a note page nothing but
 * this component.
 */

const CommandPalette = dynamic(() => import("@/components/command-palette"), { ssr: false });

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent));
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const combo = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (!combo && !slash) return;
      if (slash && isTypingTarget(event.target)) return;
      event.preventDefault();
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full border border-line bg-surface/90 px-4 py-2.5 text-left shadow-lg shadow-black/40 backdrop-blur-md transition-colors duration-150 hover:border-signal/50"
        >
          <span aria-hidden="true" className="font-mono text-sm text-signal">
            ›
          </span>
          <span className="flex-1 truncate text-sm text-text-dim">
            Search notes
            <span className="hidden sm:inline">
              , or <span className="font-mono text-text-dim">?</span> to ask
            </span>
          </span>
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[0.625rem] text-text-dim sm:block">
            {mac ? "⌘" : "Ctrl "}K
          </kbd>
        </button>
      </div>

      {open && <CommandPalette onClose={close} />}
    </>
  );
}
