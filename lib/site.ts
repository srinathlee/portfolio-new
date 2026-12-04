import { profile } from "./resume";

// Hero / nav settings. Full resume content lives in ./resume.ts.
export const site = {
  firstName: "B",
  lastName: "Srinath",
  initials: "BS",
  role: profile.title,
  tagline: "Building tomorrow. Today.",
  intro:
    "I build full-stack web apps that combine clean code with real-world thinking.",
  location: { city: "Hyderabad", country: "India" },
  availability: "Available worldwide",
  email: `mailto:${profile.email}`,
  resumeUrl: "#",
  socials: {
    linkedin: profile.linkedin,
    github: profile.github,
  },
  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Work", href: "#work" },
    { label: "Skills", href: "#skills" },
    { label: "Contact", href: "#contact" },
  ],
};
