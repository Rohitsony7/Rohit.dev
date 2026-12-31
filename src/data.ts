// All site copy lives here so it can be edited without touching layout.
// Personal details and experience are carried over from the previous Rohit.dev (resume-data.ts).

const CAREER_START = new Date("2019-01-01");

export function yearsOfExperience(now = new Date()): number {
  const ms = now.getTime() - CAREER_START.getTime();
  return Math.floor(ms / (365.25 * 24 * 3600 * 1000));
}

export const studio = {
  name: "Rohit Soni Studio",
  short: "RS",
  line: "A one-person studio from India, building for clients worldwide.",
  person: "Rohit Soni",
  email: "rsony.721@gmail.com",
  phone: "+91 78919 38911",
  phoneHref: "tel:+917891938911",
  linkedin: "https://www.linkedin.com/in/rohitsony7/",
  github: "https://github.com/Rohitsony7",
  instagram: "https://www.instagram.com/rohitsoni.ai/",
  instagramHandle: "@rohitsoni.ai",
  resume: "resume.pdf",
};

export type Service = {
  no: string;
  title: string;
  lede: string;
  includes: string[];
};

export const services: Service[] = [
  {
    no: "01",
    title: "3D websites",
    lede: "Sites with one unforgettable moment, built to load fast and read clearly on any phone.",
    includes: [
      "Art direction and a custom 3D scene",
      "Scroll-led motion with GSAP and Three.js",
      "Content structure and copy polish",
      "Lighthouse and phone performance pass",
    ],
  },
  {
    no: "02",
    title: "SaaS builds",
    lede: "From the first sketch to a working product your customers can log in to.",
    includes: [
      "Product scoping and a clear first release",
      "Web app, dashboards and admin tools",
      "Sign-in, roles and per-customer data rules",
      "Billing, emails and analytics wired in",
    ],
  },
  {
    no: "03",
    title: "Hosting and cloud",
    lede: "A setup that stays cheap while you are small and holds up when you grow.",
    includes: [
      "Domain, DNS and SSL",
      "Cloudflare, Vercel or your own cloud",
      "Databases, backups and environments",
      "Automatic deploys from GitHub",
    ],
  },
  {
    no: "04",
    title: "Security checks",
    lede: "A careful look at the gaps attackers try first, with fixes you can understand.",
    includes: [
      "Review of sign-in, forms and APIs",
      "Dependency and secret scanning",
      "Headers, rate limits and bot protection",
      "A short written report, in plain language",
    ],
  },
  {
    no: "05",
    title: "Monthly care",
    lede: "One person who knows your site, keeping it updated, fast and safe every month.",
    includes: [
      "Updates, uptime watch and backups",
      "Small content and design changes",
      "Monthly health note",
      "Priority help when something breaks",
    ],
  },
];

export type WorkItem = {
  no: string;
  kind: "own" | "career" | "sealed";
  title: string;
  role: string;
  year: string;
  summary: string;
  facts?: { value: string; label: string }[];
  tags: string[];
};

export const work: WorkItem[] = [
  {
    no: "01",
    kind: "own",
    title: "Laddu",
    role: "Personal voice agent, my own product",
    year: "2026, building",
    summary:
      "A voice assistant I am building in my own time. It is where I try agentic AI and retrieval hands-on, by making something I can actually talk to.",
    tags: ["AI", "Voice agent", "RAG"],
  },
  {
    no: "02",
    kind: "career",
    title: "Frontend at telecom scale",
    role: "Lead frontend engineer at Jio Platforms, 5G R&D",
    year: "2020–2025",
    summary:
      "Led frontend for JIO UAP, the Learning Platform, JIO GPT and network dashboards with live maps of India's telecom circles.",
    facts: [
      { value: "97.4%", label: "smaller main bundle after lazy loading" },
      { value: "23%", label: "smaller builds from shared npm packages" },
    ],
    tags: ["Angular", "Dashboards", "Maps", "Performance"],
  },
  {
    no: "03",
    kind: "sealed",
    title: "Client work, shown with permission",
    role: "3D websites and web apps for businesses",
    year: "2026",
    summary:
      "Case studies from client projects appear here once each client is happy for their work to be shown.",
    tags: ["Coming soon"],
  },
];

export const process = [
  {
    no: "I",
    title: "Discovery",
    body: "A call to understand your business, your users and what success looks like. You get a short written plan and a clear quote.",
  },
  {
    no: "II",
    title: "Design",
    body: "Direction, layouts and motion for every screen size, reviewed with you before a line of production code.",
  },
  {
    no: "III",
    title: "Build",
    body: "Clean, tested code in your own GitHub. You follow progress on a private preview link as it grows.",
  },
  {
    no: "IV",
    title: "Launch",
    body: "Domain, hosting, security checks and a final pass on real phones. Then we go live together.",
  },
  {
    no: "V",
    title: "Care",
    body: "Monthly updates, backups and small changes, so the site keeps working long after launch day.",
  },
];

export const experience = [
  { company: "Jumio Corporation", role: "SDE III (Web)", period: "2025 – now" },
  { company: "Jio Platforms, 5G R&D", role: "Lead Frontend Engineer", period: "2020 – 2025" },
  { company: "Newton School", role: "Mentor, part-time", period: "2022 – 2024" },
  { company: "Celebal Technologies", role: "Full Stack Engineer", period: "2020" },
  { company: "RoboMQ", role: "Software Development Engineer", period: "2019 – 2020" },
];

export const stack = [
  "TypeScript",
  "React",
  "Angular",
  "Next.js",
  "Node.js",
  "Three.js",
  "GSAP",
  "Postgres",
  "Cloudflare",
  "D3.js",
  "Claude",
];

export const projectTypes = [
  "3D website",
  "SaaS build",
  "Hosting and cloud",
  "Security check",
  "Monthly care",
  "Not sure yet",
];
