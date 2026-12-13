export const site = {
  handle: "Lezer90",
  role: "Developer · Systems & Software",
  location: "Somewhere on a Linux box",
  email: "hello@lezer90.dev",
  github: "https://github.com/lezer90",
  modrinth:
    "https://modrinth.com/resourcepack/lezer90s-pvp-resourcepack",
  discord: "lezer90",
  discordUrl: "https://discord.gg/rC6fth8XnU",
  nav: [
    { label: "index", href: "/", index: "01" },
    { label: "apps", href: "/apps", index: "02" },
    { label: "minecraft", href: "/minecraft", index: "03" },
  ],
} as const;

export type ProjectLink = {
  label: string;
  href?: string;
  note?: string;
};

export const toolbox = [
  {
    group: "Systems",
    items: ["Arch Linux", "Wayland", "systemd", "Nix", "Bash / Zsh", "Docker"],
  },
  {
    group: "Languages",
    items: ["Rust", "TypeScript", "Java", "Go", "Python", "SQL"],
  },
  {
    group: "Interfaces",
    items: ["GTK4", "libadwaita", "React", "Tailwind CSS", "Three.js", "CSS"],
  },
  {
    group: "Tooling",
    items: ["Neovim", "Git", "Vite", "Cargo", "Gradle", "Paper API"],
  },
];
