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
  resumeUrl: "/B-Srinath-Resume.pdf",
  // Web3Forms access key for the "Let's talk" form. It is a public key (safe in the browser);
  // NEXT_PUBLIC_WEB3FORMS_KEY in the environment overrides it.
  formKey: "6ecab669-19c9-41fe-bf2e-c9def30e116b",
  socials: {
    linkedin: profile.linkedin,
    github: profile.github,
  },
  nav: [
    { label: "Home", href: "#home" },
    { label: "Work", href: "#work" },
    { label: "Services", href: "#services" },
    { label: "Experience", href: "#experience" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ],
};
