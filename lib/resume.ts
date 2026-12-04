// Single source of truth for portfolio content, taken from B Srinath's resume
// plus the JobCount Chrome extension (live on the Chrome Web Store).

export const profile = {
  name: "B Srinath",
  title: "Full-Stack Developer",
  location: "Hyderabad, India",
  email: "iamsrinath5255@gmail.com",
  linkedin: "https://www.linkedin.com/in/srinathb5255",
  github: "https://github.com/srinathlee",
  // Instagram: the row in Contact and the footer icon appear only while this is set
  instagram: "https://www.instagram.com/beingsrinath",
  instagramNote: "AI job-search automation & fitness",
  instagramFollowers: "2.6K+",
  summary:
    "Full-Stack Developer with experience building web applications using React, Angular, Next.js, Node.js, and MongoDB. Experienced in developing features, fixing bugs, integrating APIs, and working with teams to build reliable and user-friendly applications. Comfortable working across both frontend and backend, with a focus on writing clean, maintainable code and solving real-world problems.",
};

export const skills = {
  Frontend: ["React.js", "Angular", "TypeScript", "Next.js", "Tailwind CSS", "HTML5", "CSS3"],
  Backend: ["Node.js", "Express.js", "GraphQL"],
  Databases: ["MongoDB", "SQL"],
  Languages: ["Python", "JavaScript", "C"],
  Tools: ["Docker", "Figma", "GitHub", "Postman", "Thunder Client", "Canva"],
  Concepts: ["REST APIs", "Responsive Design", "Agile Development", "Monorepo Architecture"],
};

export const experience = [
  {
    role: "Full-Stack Developer",
    company: "Freelance",
    period: "May 2026 – Present",
    mark: "freelance",
    accent: "#5b85f5",
    stats: [
      { value: 2, suffix: "", label: "Production sites" },
    ],
    results: [
      "Delivered 2 production client websites, responsive and SEO-optimised",
      "Mobile-first builds deployed on Vercel and Netlify",
    ],
    skills: ["React", "Next.js", "Tailwind CSS"],
    points: [
      "Delivered 2 production client websites using React, Next.js, and Tailwind CSS, with responsive and SEO-optimized interfaces.",
      "Developed reusable UI components, optimized page performance, and implemented mobile-first designs.",
      "Integrated dynamic content, contact workflows, animations, and deployment pipelines using Git and Netlify/Vercel.",
      "Collaborated directly with clients to understand requirements and deliver production-ready web applications.",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Shure Incorporated",
    period: "Sep 2025 – Apr 2026",
    mark: "shure",
    accent: "#b2ff33",
    image: "/experience/shure.webp",
    stats: [
      { value: 5, suffix: "", label: "Features shipped" },
      { value: 30, suffix: "+", label: "Bugs resolved" },
      { value: 6, suffix: "", label: "Months" },
    ],
    product: "Wireless Workbench",
    results: [
      "Built features for Wireless Workbench, Shure's app for managing wireless microphones and RF systems",
      "Shipped 5 features and resolved 30+ bugs, from implementation through QA",
      "Worked in Agile sprints with senior engineers, QA and designers",
    ],
    skills: ["Angular", "Electron", "TypeScript", "Monorepo"],
    points: [
      "Contributed to Wireless Workbench, Shure's cross-platform application for managing wireless microphones and RF systems.",
      "Developed and maintained features for the desktop client using Angular and Electron within a monorepo architecture.",
      "Developed 5 features and resolved 30+ bugs across release cycles, from implementation through QA verification.",
      "Optimized existing features for performance and reliability, resolving defects reported in production environments.",
      "Collaborated in Agile sprints with senior engineers, QA, and designers to plan and deliver features iteratively.",
    ],
  },
  {
    role: "Freelance Developer",
    company: "Aumpharmaneeds",
    period: "Feb 2025 – Mar 2025",
    mark: "aumpharmaneeds",
    accent: "#2dd4bf",
    stats: [
      { value: 2, suffix: "", label: "Months" },
    ],
    results: [
      "Built a responsive React UI from design mockups",
      "Integrated REST APIs for real-time data",
    ],
    skills: ["React", "REST APIs"],
    points: [
      "Built a responsive, dynamic user interface in React.js, translating design mockups into production-ready pages.",
      "Integrated frontend components with REST APIs to enable real-time data interaction and smooth user workflows.",
    ],
  },
];

export const projects = [
  {
    name: "JobCount",
    kind: "Chrome Extension · Live on Chrome Web Store",
    tagline: "Track every job you apply to. All data stays on your device.",
    url: "https://chromewebstore.google.com/detail/jobcount/bfmnijiklfdiocjidknhejngjpafnofd",
    points: [
      "Counts every application so job seekers can set and hit a daily target, aimed at Naukri, LinkedIn, Internshala, Unstop and campus-drive Google Forms.",
      "Auto-saves a job when the site confirms the application, with an Edit / Undo toast. Other sites can save with Alt+S, the right-click menu or the toolbar; the form auto-fills and keeps the full job description.",
      "Duplicate check: reopening a job you already applied to shows when you applied.",
      "Daily goal with a live count on the toolbar icon, reminders, and streaks that rest days don't break.",
      "Side-panel tracker with List and Board views, search, filters and per-application notes and status history (Saved → Applied → Test → Interview → Offer / Rejected / No reply).",
      "Follow-up nudges after 21 days with a ready-to-copy email or LinkedIn message.",
      "Privacy-first: no account, no servers, no tracking. Data stays in the user's Chrome, with backup / CSV export and one-click delete.",
    ],
    stack: ["Chrome Extensions (Manifest V3)", "JavaScript"],
    highlights: ["Auto-saves the job the moment you apply", "Daily goal, live count and streaks", "Private by design: no account, no servers"],
    featured: true,
  },
  {
    name: "Hyre",
    kind: "AI Recruiting Platform",
    tagline: "An AI recruiting workspace for the full hiring pipeline.",
    url: "https://github.com/srinathlee/hyre",
    points: [
      "Covers candidate sourcing, AI-powered job–candidate matching, interview scheduling, and task management.",
      "Claude-powered AI assistant that drafts job descriptions and surfaces pipeline and candidate insights.",
    ],
    stack: ["Next.js", "Node.js", "MongoDB", "Claude API"],
    highlights: ["AI job–candidate matching", "Claude assistant drafts job descriptions"],
    featured: true,
  },
  {
    name: "Zenvego",
    kind: "Breakfast Subscription Platform",
    tagline: "Plant-based breakfast bowls by subscription, delivered fresh every morning.",
    url: "https://github.com/srinathlee/zenvego",
    points: [
      "Responsive website with product listings, planning, and nutrition summaries.",
      "Interactive plan selection, duration-based calculations, and WhatsApp integration to simplify ordering.",
      "Improved mobile responsiveness and UI components to simplify subscription ordering.",
    ],
    stack: ["React.js", "TypeScript", "Tailwind CSS"],
    highlights: ["Zen Planner: protein, fibre and calories for any plan", "Weekly / monthly plans, ordered over WhatsApp"],
    featured: true,
  },
];

// "What I Do" — each service points at real work as proof
export const services = [
  {
    name: "Frontend Development",
    text: "Fast, accessible interfaces that turn designs into production-ready screens.",
    skills: ["React", "Next.js", "Angular", "TypeScript"],
    proof: "Shure Wireless Workbench",
  },
  {
    name: "Full-Stack & APIs",
    text: "Backends, REST and GraphQL APIs, and the data layer behind them.",
    skills: ["Node.js", "Express", "GraphQL", "MongoDB"],
    proof: "Hyre",
    href: "https://github.com/srinathlee/hyre",
  },
  {
    name: "Browser Extensions",
    text: "Chrome extensions that live where people already work, and keep their data private.",
    skills: ["Chrome MV3", "JavaScript"],
    proof: "JobCount, live on the Chrome Web Store",
    href: "https://chromewebstore.google.com/detail/jobcount/bfmnijiklfdiocjidknhejngjpafnofd",
  },
  {
    name: "Client Websites",
    text: "Responsive, SEO-friendly sites, deployed and handed over ready to run.",
    skills: ["Tailwind CSS", "SEO", "Vercel / Netlify"],
    proof: "2 freelance production sites",
  },
];

export const education = [
  {
    school: "MallaReddy Engineering College",
    degree: "B.Tech, Computer Science and Engineering",
    period: "2021 – 2025",
    score: "CGPA 7.3 / 10",
  },
  {
    school: "Narayana Junior College",
    degree: "Intermediate (MPC)",
    period: "2019 – 2021",
    score: "97%",
  },
];

// "How I work" — the four steps of an engagement
export const steps = [
  {
    title: "Discover",
    text: "We talk through your goals, your users and what the product has to do, so nothing is built on a guess.",
    gets: "A clear scope and timeline",
    icon: "search",
  },
  {
    title: "Design",
    text: "Wireframes and UI in Figma, alongside the technical plan: the stack, the data and the integrations.",
    gets: "An approved design before any code",
    icon: "pen",
  },
  {
    title: "Build",
    text: "Clean, reusable code in short sprints, with regular demos so you see progress and steer it early.",
    gets: "A staging link to review as it grows",
    icon: "code",
  },
  {
    title: "Launch",
    text: "Deployed on Vercel or Netlify with SEO and performance checks, then handed over with everything documented.",
    gets: "A live site, docs and support after launch",
    icon: "rocket",
  },
];
