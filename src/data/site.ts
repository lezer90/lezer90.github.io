export const site = {
  name: "Lezer90",
  handle: "lezer90yt",
  role: "developer · arch linux · minecraft systems",
  roles: ["Developer", "Server owner", "3D modeler"],
  status: "Building Aether and Sculk, and running CoreSMP.",
  location: "Africa/Cairo",

  email: "lezerio.90.anas@gmail.com",
  github: "https://github.com/Lezer90",
  githubHandle: "lezer90",
  avatar: "https://github.com/Lezer90.png",
  modrinth: "https://modrinth.com/resourcepack/lezer90s-pvp-resourcepack",
  discord: "lezer90yt",

  nav: [
    { label: "index", href: "/" },
    { label: "apps", href: "/apps" },
    { label: "minecraft", href: "/minecraft" },
  ],

  bio: "I build small, fast tools and the systems underneath them — native Linux apps in Rust, careful web interfaces in TypeScript, and Minecraft plugins that hold up with a full lobby online.",

  hobbies: [
    "40+ player smp",
    "blockbench",
    "arch linux",
    "desktop & web tools",
  ],
} as const;

/** Which page carries a service's long-form pitch. */
export type ServiceArea = "web" | "minecraft";

export type Service = {
  id: string;
  title: string;
  tag: string;
  area: ServiceArea;
  summary: string;
  deliverables: string[];
};

/**
 * What can be commissioned. The home strip reads the titles, `/apps` shows the
 * web entries and `/minecraft` the game ones, so each service is written once.
 */
export const services: Service[] = [
  {
    id: "websites",
    title: "Websites & portfolios",
    tag: "web",
    area: "web",
    summary:
      "Portfolio sites, product pages and small web apps — designed and built end to end, quick on a phone and easy to keep updated.",
    deliverables: ["design + build", "React + TypeScript", "responsive", "deploy"],
  },
  {
    id: "plugins",
    title: "Minecraft plugins",
    tag: "paper",
    area: "minecraft",
    summary:
      "Custom Paper and Spigot plugins — game modes, combat systems, economy and server tooling that hold up with a full lobby online.",
    deliverables: ["Paper / Spigot", "Java 21", "config-driven", "server-tested"],
  },
  {
    id: "models",
    title: "3D models & items",
    tag: "3d",
    area: "minecraft",
    summary:
      "Hand-built Blockbench models for items, weapons and props, kept inside the game's texture budget and ready to drop in.",
    deliverables: ["Blockbench", "items & weapons", "clean UVs", "in-game ready"],
  },
  {
    id: "packs",
    title: "PvP & resource packs",
    tag: "textures",
    area: "minecraft",
    summary:
      "Readable combat packs — one palette across armor, tools and crystals, with shorter weapons and quieter effects.",
    deliverables: ["custom palette", "pvp-tuned", "optifine-ready", "pack icon + meta"],
  },
  {
    id: "desktop",
    title: "Desktop & CLI tools",
    tag: "software",
    area: "web",
    summary:
      "Small native utilities and command-line tools in Rust — local-first, quick to start and quiet on resources.",
    deliverables: ["Rust", "native desktop", "CLI utilities", "local-first"],
  },
  {
    id: "bots",
    title: "Discord bots & tooling",
    tag: "tooling",
    area: "web",
    summary:
      "Server bots and moderation tooling — slash commands, role flows and integrations wired into your community.",
    deliverables: ["slash commands", "roles & moderation", "integrations", "hosted"],
  },
];
