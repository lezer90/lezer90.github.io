export const site = {
  name: "Lezer90",
  handle: "lezer90yt",
  role: "Developer · Systems & Software",
  location: "Somewhere on a Linux box",

  /**
   * Replace this placeholder with the real address.
   * It is shown as an editable placeholder everywhere on the site.
   */
  email: "you@yourdomain.com",
  emailPlaceholder: true,

  github: "https://github.com/lezer90",
  githubHandle: "lezer90",
  modrinth:
    "https://modrinth.com/resourcepack/lezer90s-pvp-resourcepack",

  /** Used for the copy-to-clipboard contact chip. No invite link. */
  discord: "lezer90yt",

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
