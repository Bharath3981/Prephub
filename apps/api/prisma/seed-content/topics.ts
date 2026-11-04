/**
 * Every entry gets a tag for its topic, so a reader can filter by it (/tags/react, /questions?tag=react).
 * A category is one topic when it has an entry here; multi-topic categories (Caching + Redis + Rate
 * Limits, AWS + queues + cron, Docker + configs) are tagged per section instead.
 */
export const categoryTags: Record<string, string> = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  databases: "Databases",
  "project-scenarios": "Project Scenarios",
  "coding-round": "Coding Round",
  dsa: "DSA",
  react: "React",
  "next-js": "Next.js",
  "node-js": "Node.js",
  "rest-apis": "REST APIs",
  "jwt-authentication": "JWT",
};

/**
 * Themed question groups in the source files. Each is folded into the category's single "Interview
 * Questions" section, and its theme becomes a tag on every question in it.
 * key: "<category slug>/<group slug>"
 */
export const sectionTags: Record<string, string> = {
  "node-js/event-loop": "Event Loop",
  "node-js/error-handling": "Error Handling",
  "node-js/performance": "Performance",
  "caching-redis/caching": "Caching",
  "caching-redis/redis": "Redis",
  "caching-redis/rate-limiting": "Rate Limiting",
  "aws-queues-cron/aws": "AWS",
  "aws-queues-cron/sqs-and-workers": "SQS",
  "aws-queues-cron/cron-jobs": "Cron",
  "docker-configs/docker": "Docker",
  "docker-configs/env-configs": "Environment Configs",
};

/**
 * Question sections that stay on their own instead of being folded into "Interview Questions".
 * key: "<category slug>/<section slug>"
 */
export const standaloneQuestionSections = new Set(["javascript/coding-questions", "dsa/problems"]);

/** Tags this file used to use that a topic tag now replaces; removed once nothing uses them. */
export const retiredTagSlugs = ["rest", "config"];

/** Sections an earlier version of the seed created for these groups; deleted once the entries live in Interview Questions. */
export const retiredSections: Record<string, string[]> = {
  "node-js": ["event-loop", "error-handling", "performance"],
  "caching-redis": ["caching", "redis", "rate-limiting"],
  "aws-queues-cron": ["aws", "sqs-and-workers", "cron-jobs"],
  "docker-configs": ["docker", "env-configs"],
};
