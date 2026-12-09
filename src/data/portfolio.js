export const PROFILE = {
  brand: "Afdal",
  fullName: "M. Afdal Huda",
  badgePhoto: "/assets/images/profile.jpg",
  portfolioUrl: "https://afdalhuda.web.id/",
  whatsappUrl: "https://wa.me/+6282246830376",
  whatsappNumber: "+62 822-4683-0376",
  // Isi VITE_PUBLIC_EMAIL saat deploy untuk mengaktifkan tombol Copy Email.
  email: import.meta.env.VITE_PUBLIC_EMAIL || "",
  cvUrl: "/assets/cv/cv.pdf",
};

export const NAV_LINKS = [
  { id: "hero", href: "#hero", labelKey: "nav.home" },
  { id: "about", href: "#about", labelKey: "nav.about" },
  { id: "skills", href: "#skills", labelKey: "nav.skills" },
  { id: "projects", href: "#projects", labelKey: "nav.projects" },
  { id: "education", href: "#education", labelKey: "nav.education" },
  { id: "contact", href: "#contact", labelKey: "nav.contact" },
];

export const ABOUT_CHIPS = ["about.chip1", "about.chip2", "about.chip3"];

export const SKILLS = [
  {
    id: "programming",
    icon: "code",
    titleKey: "skills.s1t",
    descKey: "skills.s1d",
    delay: 1,
  },
  {
    id: "hardware",
    icon: "cpu",
    titleKey: "skills.s2t",
    descKey: "skills.s2d",
    delay: 2,
  },
  {
    id: "web",
    icon: "globe",
    titleKey: "skills.s3t",
    descKey: "skills.s3d",
    delay: 3,
  },
  {
    id: "problem-solving",
    icon: "bulb",
    titleKey: "skills.s4t",
    descKey: "skills.s4d",
    delay: 4,
  },
  {
    id: "engineering",
    icon: "cog",
    titleKey: "skills.s5t",
    descKey: "skills.s5d",
    delay: 5,
  },
];

export const TECH_STACK = [
  { id: "react", name: "React" },
  { id: "vite", name: "Vite" },
  { id: "rust", name: "Rust" },
  { id: "wasm", name: "WebAssembly" },
  { id: "javascript", name: "JavaScript" },
  { id: "html", name: "HTML5" },
  { id: "css", name: "CSS3" },
  { id: "git", name: "Git" },
  { id: "linux", name: "Linux" },
];

export const PROJECTS = [
  {
    id: "mibers",
    title: "Portal-MiBers",
    href: "https://mibersduoanam.my.id/",
    image: "/assets/images/mibers.png",
    imageAlt: "Tampilan Portal-MiBers",
    descKey: "projects.p1d",
    fullDescKey: "projects.p1full",
    highlightKeys: ["projects.p1h1", "projects.p1h2", "projects.p1h3"],
    stack: ["HTML5", "CSS3", "JavaScript"],
    tagKeys: ["projects.p1tag1", "projects.p1tag2"],
    delay: 1,
    comingSoon: false,
  },
  {
    id: "wasm-lanyard",
    titleKey: "projects.p2title",
    href: "https://afdalhuda.web.id/",
    repoUrl: "https://github.com/afdalhuda/porto",
    visual: "wasm",
    descKey: "projects.p2d",
    fullDescKey: "projects.p2full",
    highlightKeys: ["projects.p2h1", "projects.p2h2", "projects.p2h3"],
    stack: ["React", "Vite", "Rust", "WebAssembly", "Canvas"],
    tagKeys: ["projects.p2tag1", "projects.p2tag2"],
    delay: 2,
    comingSoon: false,
  },
  {
    id: "soon-1",
    titleKey: "projects.soon",
    descKey: "projects.p3d",
    tagKeys: ["projects.tag3"],
    delay: 3,
    comingSoon: true,
  },
];

export const EDUCATION = [
  {
    id: "pnp",
    periodKey: "edu.e1p",
    titleKey: "edu.e1t",
    descKey: "edu.e1d",
    delay: 1,
  },
  {
    id: "unp",
    periodKey: "edu.e2p",
    titleKey: "edu.e2t",
    descKey: "edu.e2d",
    delay: 2,
  },
  {
    id: "sman2",
    periodKey: "edu.e4p",
    titleKey: "edu.e4t",
    descKey: "edu.e4d",
    delay: 3,
  },
];

export const SOCIAL_LINKS = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/afdalhuda",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://instagram.com/afdalhudaa",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://linkedin.com/in/afdalhuda",
  },
];
