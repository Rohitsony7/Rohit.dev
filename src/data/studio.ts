// Studio copy. Personal details, experience and skills live in resume.ts,
// carried over unchanged from the previous Rohit.dev.

/** Studio name, used across the site. */
export const studio = {
  name: "Rohit.dev Studio",
  founder: "Rohit Soni",
};

export const links = {
  email: "rsony.721@gmail.com",
  linkedin: "https://www.linkedin.com/in/rohitsony7/",
  github: "https://github.com/Rohitsony7",
  twitter: "https://twitter.com/rohit_sony7",
  instagram: "https://www.instagram.com/rohitsoni.ai/",
  resume: "resume.pdf",
  whatsapp: "https://wa.me/917891938911",
};

/** A WhatsApp chat link with a first message already typed. */
export const waLink = (text: string) => `${links.whatsapp}?text=${encodeURIComponent(text)}`;

export type Build = { id: "tickets" | "hotel" | "school"; for: string; name: string; line: string; ask: string };

/** Work in progress. No client names, designs or photos: each mockup is drawn fresh. */
export const builds: Build[] = [
  {
    id: "tickets",
    for: "For a client in the US",
    name: "Ticketing and member desk",
    line: "Tickets, check-in at the door and member records in one place, so a volunteer team can run big events.",
    ask: "Hi Rohit.dev Studio, I saw the ticketing platform you're building. I'd like to talk about something similar.",
  },
  {
    id: "hotel",
    for: "For a royal family's fort hotel in Rajasthan",
    name: "Heritage hotel bookings",
    line: "Rooms, stays and guest requests handled online, with a site that feels like walking into the fort.",
    ask: "Hi Rohit.dev Studio, I saw the heritage hotel system you're building. I'd like to talk about one for my property.",
  },
  {
    id: "school",
    for: "For schools",
    name: "School intelligence platform",
    line: "Attendance, fees, results and parent updates together, with clear signals on which students need help early.",
    ask: "Hi Rohit.dev Studio, I saw the school platform you're building. I'd like to know more.",
  },
];

export type Service = {
  id: string;
  name: string;
  /** Contact-form chip this service preselects. */
  chip: string;
  line: string;
  forWho: string;
  includes: string[];
  mark: "cube" | "grid" | "globe" | "shield" | "pulse";
};

/** The studio's five services. Also one slab each in the hero's 3D stack, top to bottom. */
export const services: Service[] = [
  {
    id: "3d-websites",
    name: "3D websites",
    chip: "3D website",
    line: "A site with one moment people remember, built to load fast and read clearly on any phone.",
    forWho: "Hotels, brands, studios and launches that need to stand out.",
    includes: [
      "Art direction and a custom 3D scene",
      "Scroll-led motion with Three.js and GSAP",
      "Every page tuned for phones and slow networks",
      "Content structure and copy polish",
    ],
    mark: "cube",
  },
  {
    id: "saas",
    name: "SaaS products",
    chip: "SaaS product",
    line: "From the first sketch to a working product your customers can sign in to and pay for.",
    forWho: "Founders and teams with an idea, a spreadsheet or an old tool to replace.",
    includes: [
      "Scoping a clear first release",
      "Web app, dashboards and admin tools",
      "Sign-in, roles and per-customer data rules",
      "Billing, emails and analytics wired in",
    ],
    mark: "grid",
  },
  {
    id: "hosting",
    name: "Hosting and cloud",
    chip: "Hosting and cloud",
    line: "A setup that stays cheap while you're small and holds up when you grow.",
    forWho: "Anyone moving off a slow host, or launching something new.",
    includes: [
      "Domain, DNS and SSL",
      "Cloudflare, Vercel or your own cloud",
      "Databases, backups and environments",
      "Automatic deploys from GitHub",
    ],
    mark: "globe",
  },
  {
    id: "security",
    name: "Security checks",
    chip: "Security check",
    line: "A careful look at the gaps attackers try first, with fixes explained in plain language.",
    forWho: "Sites and apps that hold customer data, payments or logins.",
    includes: [
      "Review of sign-in, forms and APIs",
      "Dependency and secret scanning",
      "Headers, rate limits and bot protection",
      "A short written report you can act on",
    ],
    mark: "shield",
  },
  {
    id: "care",
    name: "Monthly care",
    chip: "Monthly care",
    line: "We keep your site updated, fast and safe, month after month, and we already know how it's built.",
    forWho: "Businesses that want the site looked after without hiring a team.",
    includes: [
      "Updates, uptime watch and backups",
      "Small content and design changes",
      "A monthly health note",
      "Help first when something breaks",
    ],
    mark: "pulse",
  },
];

export const process = [
  { title: "Discovery", body: "A call about your business and users, then a short written plan and a clear quote." },
  { title: "Design", body: "Direction, layouts and motion for every screen, agreed with you before production code." },
  { title: "Build", body: "Tested code in your own GitHub, with a private preview link you can follow." },
  { title: "Launch", body: "Domain, hosting, security checks and a last pass on real phones." },
  { title: "Care", body: "Updates, backups and small changes, so it keeps working long after launch." },
];

export const projectTypes = [...services.map((x) => x.chip), "Not sure yet"];
