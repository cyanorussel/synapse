/**
 * Domains and node types — design.md §2.
 *
 * A note's domain comes from its directory under content/, never from
 * frontmatter. Domains are a legend (colour + nav section), not a hierarchy:
 * notes link freely across them.
 *
 * `color` duplicates the --color-d-* tokens in globals.css. That file styles
 * the DOM; this one feeds JS consumers (graph painters, OG images). If you
 * change a hue, change both.
 */

export const DOMAINS = {
  retrieval: {
    label: "Retrieval",
    color: "#4dd8e6",
    blurb: "Chunking, embeddings, hybrid search, reranking, RAG evaluation.",
  },
  orchestration: {
    label: "Orchestration",
    color: "#7c9fe6",
    blurb: "LangChain, LangGraph, LlamaIndex, agent loops, tool use.",
  },
  protocols: {
    label: "Protocols",
    color: "#4de69f",
    blurb: "MCP, function and tool schemas, structured outputs, interop.",
  },
  security: {
    label: "Security",
    color: "#e6584d",
    blurb: "Prompt injection, jailbreak taxonomy, guardrails, red-teaming.",
  },
  evaluation: {
    label: "Evaluation",
    color: "#d18ce6",
    blurb: "Benchmarks, LLM-as-judge, eval harnesses, metric design.",
  },
  inference: {
    label: "Inference",
    color: "#e69f4d",
    blurb: "Serving, determinism, batching, checkpoints, and resource control.",
  },
  papers: {
    label: "Papers",
    color: "#e6c84d",
    blurb: "Per-paper reading notes.",
  },
  blog: {
    label: "Blog",
    color: "#8b98a5",
    blurb: "Dated posts — opinion, build logs, synthesis.",
  },
} as const satisfies Record<string, { label: string; color: string; blurb: string }>;

export type Domain = keyof typeof DOMAINS;

export const DOMAIN_SLUGS = Object.keys(DOMAINS) as Domain[];

export function isDomain(value: string): value is Domain {
  return Object.hasOwn(DOMAINS, value);
}

export function domainColor(domain: Domain): string {
  return DOMAINS[domain].color;
}

/**
 * Node types — orthogonal to domain. Controls graph shape (phase 2) and the
 * metadata block on a note page.
 */
export const NODE_TYPES = {
  concept: { label: "Concept", shape: "circle" },
  technique: { label: "Technique", shape: "rounded-square" },
  tool: { label: "Tool", shape: "hexagon" },
  paper: { label: "Paper", shape: "diamond" },
  benchmark: { label: "Benchmark", shape: "triangle" },
  experiment: { label: "Experiment", shape: "double-circle" },
  post: { label: "Post", shape: "small-square" },
} as const satisfies Record<string, { label: string; shape: string }>;

export type NodeType = keyof typeof NODE_TYPES;

export const NODE_TYPE_SLUGS = Object.keys(NODE_TYPES) as NodeType[];

export const STATUSES = {
  seed: {
    label: "Seed",
    blurb: "Early and incomplete — captured so it exists, not because it is finished.",
  },
  growing: {
    label: "Growing",
    blurb: "Actively being worked out. Broadly right, still moving.",
  },
  evergreen: {
    label: "Evergreen",
    blurb: "Settled. Revised when the field moves, not when my understanding does.",
  },
} as const satisfies Record<string, { label: string; blurb: string }>;

export type Status = keyof typeof STATUSES;

export const CONFIDENCES = ["high", "medium", "low"] as const;
export type Confidence = (typeof CONFIDENCES)[number];

export const DIFFICULTY_LABELS: Record<1 | 2 | 3, string> = {
  1: "Intro",
  2: "Working knowledge",
  3: "Assumes fluency",
};
