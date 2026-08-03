"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import type { SearchDoc } from "@/lib/search-doc";

/**
 * The expanded command surface — design.md §6.
 *
 * One input, two modes disambiguated by a `?` prefix: plain text searches
 * locally and instantly, `?` will hand the query to the assistant (phase 3).
 * Nothing here touches the network per keystroke; that is what makes these
 * interfaces feel fast.
 *
 * Loaded on demand by CommandBar, so neither this module nor minisearch is in
 * any page's first-load bundle.
 */

type Hit = SearchDoc & { matchedTags: string[] };

let docsPromise: Promise<SearchDoc[]> | undefined;
function loadDocs(): Promise<SearchDoc[]> {
  docsPromise ??= fetch("/search.json").then((res) => {
    if (!res.ok) throw new Error(`search.json responded ${res.status}`);
    return res.json() as Promise<SearchDoc[]>;
  });
  return docsPromise;
}

let indexPromise: ReturnType<typeof buildIndex> | undefined;

function loadIndex() {
  indexPromise ??= buildIndex();
  return indexPromise;
}

async function buildIndex() {
  const [{ default: MiniSearch }, docs] = await Promise.all([import("minisearch"), loadDocs()]);
  const index = new MiniSearch<SearchDoc>({
    idField: "slug",
    fields: ["title", "summary", "tags"],
    storeFields: [],
    searchOptions: {
      prefix: true,
      fuzzy: 0.2,
      boost: { title: 3, tags: 2 },
      combineWith: "AND",
    },
  });
  index.addAll(docs);
  return { index, byId: new Map(docs.map((d) => [d.slug, d])) };
}

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [hits, setHits] = useState<Hit[]>([]);
  const [recent, setRecent] = useState<SearchDoc[]>([]);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);

  const isAssistant = query.trimStart().startsWith("?");

  // <dialog>.showModal() gives us the focus trap, the inert background, and
  // Escape-to-close for free. Hand-rolling those is how modals go wrong.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadIndex()
      .then(({ byId }) => {
        if (cancelled) return;
        setRecent(
          [...byId.values()].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 6),
        );
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (isAssistant || trimmed.length === 0) {
      setHits([]);
      setActive(0);
      return;
    }
    let cancelled = false;
    void loadIndex().then(({ index, byId }) => {
      if (cancelled) return;
      const needle = trimmed.toLowerCase();
      const next: Hit[] = [];
      for (const result of index.search(trimmed).slice(0, 8)) {
        const doc = byId.get(result.id);
        if (!doc) continue;
        next.push({ ...doc, matchedTags: doc.tags.filter((t) => t.includes(needle)) });
      }
      setHits(next);
      setActive(0);
    });
    return () => {
      cancelled = true;
    };
  }, [query, isAssistant]);

  const shown = useMemo<SearchDoc[]>(
    () => (query.trim().length === 0 ? recent : hits),
    [query, recent, hits],
  );

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active, shown]);

  function go(doc: SearchDoc | undefined) {
    if (!doc) return;
    onClose();
    router.push(`/n/${doc.slug}`);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown" || (event.key === "n" && event.ctrlKey)) {
      event.preventDefault();
      setActive((i) => (shown.length === 0 ? 0 : (i + 1) % shown.length));
    } else if (event.key === "ArrowUp" || (event.key === "p" && event.ctrlKey)) {
      event.preventDefault();
      setActive((i) => (shown.length === 0 ? 0 : (i - 1 + shown.length) % shown.length));
    } else if (event.key === "Enter" && !isAssistant) {
      event.preventDefault();
      go(shown[active]);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        // Clicks that land on the dialog element itself are backdrop clicks.
        if (event.target === dialogRef.current) onClose();
      }}
      aria-label="Search notes"
      className="m-0 w-full max-w-2xl border-0 bg-transparent p-0 backdrop:bg-bg/80 backdrop:backdrop-blur-sm sm:mx-auto sm:mt-[12vh]"
    >
      <div className="mx-4 overflow-hidden rounded-lg border border-line bg-surface shadow-2xl shadow-black/50 sm:mx-0">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <span aria-hidden="true" className="font-mono text-sm text-signal">
            {isAssistant ? "?" : "›"}
          </span>
          {/* The dialog exists to take focus, so autofocus is correct here. */}
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-activedescendant={shown[active] ? `${listId}-${shown[active].slug}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search notes, or start with ? to ask"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            className="h-12 w-full bg-transparent text-[0.9375rem] text-text outline-none placeholder:text-text-dim"
          />
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[0.625rem] text-text-dim sm:block">
            Esc
          </kbd>
        </div>

        {isAssistant ? (
          <div className="px-4 py-6 text-sm text-text-dim">
            <p className="font-mono text-[0.6875rem] tracking-wide uppercase text-warn">
              Assistant — not yet wired
            </p>
            <p className="mt-2 leading-relaxed">
              Asking questions of the corpus arrives in phase&nbsp;3, once the retrieval index
              exists. Drop the <code className="font-mono text-text">?</code> to search titles,
              summaries, and tags instead.
            </p>
          </div>
        ) : failed ? (
          <p className="px-4 py-6 text-sm text-text-dim">
            The search index failed to load. Reload the page, or browse by{" "}
            <a href="/about" className="text-signal underline">
              domain
            </a>
            .
          </p>
        ) : !ready ? (
          <p className="px-4 py-6 font-mono text-xs text-text-dim">Loading index…</p>
        ) : shown.length === 0 ? (
          <p className="px-4 py-6 text-sm text-text-dim">
            Nothing matches <span className="text-text">{query.trim()}</span>. The corpus is small —
            it may simply not be written yet.
          </p>
        ) : (
          <>
            <p
              id={`${listId}-label`}
              className="px-4 pt-3 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim"
            >
              {query.trim().length === 0 ? "Recently updated" : `${shown.length} matches`}
            </p>
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={`${listId}-label`}
              className="max-h-[50vh] overflow-y-auto p-2"
            >
              {shown.map((doc, i) => (
                <li key={doc.slug}>
                  <button
                    type="button"
                    id={`${listId}-${doc.slug}`}
                    role="option"
                    aria-selected={i === active}
                    data-active={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(doc)}
                    className="flex w-full items-start gap-3 rounded-md px-2 py-2 text-left transition-colors duration-100 data-[active=true]:bg-surface-raise"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: doc.color }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-text">{doc.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-text-dim">
                        {doc.summary}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[0.625rem] tracking-wide uppercase text-text-dim">
                      {doc.domainLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </dialog>
  );
}
