import Link from "next/link";

import { DOMAINS, DOMAIN_SLUGS } from "@/lib/domains";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-mono text-sm">
          <span
            aria-hidden="true"
            className="inline-block size-2 rotate-45 border border-signal bg-signal/25"
          />
          <span className="font-medium tracking-tight">{siteConfig.name}</span>
        </Link>

        <nav aria-label="Domains" className="min-w-0 flex-1">
          <ul className="flex items-center gap-4 overflow-x-auto text-[0.6875rem] font-mono tracking-wide uppercase [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {DOMAIN_SLUGS.map((domain) => (
              <li key={domain}>
                <Link
                  href={domain === "blog" ? "/blog" : `/domain/${domain}`}
                  className="group flex items-center gap-1.5 whitespace-nowrap text-text-dim transition-colors duration-150 hover:text-text"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full opacity-60 transition-opacity duration-150 group-hover:opacity-100"
                    style={{ backgroundColor: DOMAINS[domain].color }}
                  />
                  {DOMAINS[domain].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          href="/about"
          className="shrink-0 font-mono text-[0.6875rem] tracking-wide uppercase text-text-dim transition-colors duration-150 hover:text-text"
        >
          About
        </Link>
      </div>
    </header>
  );
}
