export const site = {
  name: "Lezer90",
  handle: "lezer90yt",
  role: "developer · arch linux · minecraft systems",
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
    "running a 40+ player Minecraft SMP",
    "3D modeling in Blockbench",
    "customizing Arch Linux",
    "building desktop & web tools",
  ],
} as const;

export const commands = [
  { name: "whoami", note: "identity, hobbies, local time, contact" },
  { name: "fastfetch", note: "system and toolchain readout" },
  { name: "apps", note: "Aether and Sculk — /apps" },
  { name: "minecraft", note: "CoreSMP, maces, models — /minecraft" },
  { name: "home", note: "return to the landing shell" },
  { name: "clear", note: "reset the terminal output" },
  { name: "help", note: "list available commands" },
] as const;
