export type Project = {
  title: string;
  blurb: string;
  story?: string;
  stack: string[];
  year: string;
  links: { live?: string; source?: string };
  featured?: boolean;
  status?: string;
  image?: string;
  logo?: string;
  categories?: ("Frontend" | "Backend" | "Fullstack")[];
};

export type Job = {
  company: string;
  role: string;
  period: string;
  blurb: string;
  url?: string;
};

export type Post = {
  title: string;
  summary: string;
  date: string;
  url: string;
  readingTime?: string;
};

export type OpenSourceContribution = {
  title: string;
  repo: string;
  prNumber: number;
  url: string;
  status: "Merged";
  mergedAt?: string;
  description: string;
  technologies: string[];
};

/*
 * Single source of truth for portfolio content.
 * Empty strings / empty arrays hide the related UI automatically.
 * Only add facts that can be verified (see MY_INFO.md section 15).
 */
export const site = {
  name: "Nitish Kumar Singh",
  alternateNames: ["Nitish Singh", "Nitish Kumar", "Nitish", "nitishdotdev"],
  firstName: "Nitish",
  initials: "NKS",
  // Production canonical base. Change this one value when moving to a custom domain.
  url: "https://nitishdotdev.vercel.app",
  role: "Full-Stack Developer · Backend Engineer · Clean Code Advocate · Open Source Contributor",
  location: "Delhi, India",
  timezone: "Asia/Kolkata",

  // Leave empty until verified; the contact UI hides unset links.
  email: "nitishkumarsingh.cs@gmail.com",

  // Add image paths (e.g. "/images/profile2.webp") to enable the avatar switcher.
  profileImages: ["/images/profile.webp"] as string[],
  // Hero banner image (files live in public/images/).
  bannerImage: "/images/banner.webp",
  bannerImageAlt: "Illustrated night sky with swirling blue clouds and yellow stars over a village",
  bannerImageSources: ["/images/banner-768.webp 768w", "/images/banner-1152.webp 1152w", "/images/banner.webp 1600w"],
  socialBannerImage: "/social-banner-v3.png",

  headlines: [
    "Full-Stack Developer",
    "Backend Engineer",
    "Clean Code Advocate",
    "Open Source Contributor",
  ],

  about: {
    intro:
      "Hey, I'm Nitish — also known as Nitish Singh, Nitish Kumar and nitishdotdev. I'm a second-year B.Tech CSE (AI & ML) student who loves turning ideas into practical, well-built products. I enjoy building, shipping and continuously improving software.",
    points: [
      {
        lead: "I build real products.",
        text: "I've built and shipped projects like StudyKarle and CampusBus, turning ideas into applications people can actually use.",
      },
      {
        lead: "I enjoy the full stack.",
        text: "From React and TypeScript to Node.js, Express and PostgreSQL, I love bringing different pieces together to build complete products.",
      },
      {
        lead: "I care about good engineering.",
        text: "Clean code, thoughtful design, solving problems and sweating the small details matter to me.",
      },
    ],
    outro: "Always learning, building and looking for interesting problems to solve.",
  },

  tldr: [
    "Building Products.",
    "Stack: React · Node.js · PostgreSQL",
    "Shipping consistently.",
    "Learning: System design · DSA · AI/ML",
  ],

  // Footer rotator: short personal statements.
  quotes: [
    {
      text: "Stay hungry. Stay foolish.",
      author: "Steve Jobs · Stanford Commencement, 2005",
    },
    {
      text: "The first principle is that you must not fool yourself—and you are the easiest person to fool.",
      author: "Richard Feynman · Caltech Commencement, 1974",
    },
    {
      text: "We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil.",
      author: "Donald Knuth · Structured Programming with go to Statements, 1974",
    },
    {
      text: "Talk is cheap. Show me the code.",
      author: "Linus Torvalds · Linux kernel mailing list, 2000",
    },
    {
      text: "Imagination is more important than knowledge.",
      author: "Albert Einstein · Saturday Evening Post interview, 1929",
    },
  ],

  socials: {
    github: "https://github.com/nitishdotdev",
    linkedin: "https://www.linkedin.com/in/nitishdotdev/",
    instagram: "https://www.instagram.com/nitishdotdev/",
    twitter: "https://x.com/nitishdotdev",
    resume: "https://nitishdotdev.vercel.app", // per update request: links to the live portfolio
    medium: "", // no publishing platform confirmed yet
  },

  // Independent work (no formal employment confirmed in MY_INFO.md).
  experienceTitle: "Independent Projects",
  experience: [
    {
      company: "Independent",
      role: "Developer & Product Builder",
      period: "",
      blurb:
        "Building and iterating on web products, including an education resource platform and a campus transportation platform. Working across frontend interfaces, backend APIs, authentication, PostgreSQL data models, deployment, and production debugging.",
    },
  ] as Job[],

  projects: [
    {
      title: "StudyKarle",
      blurb:
        "An education resource platform for engineering students. It organizes notes, previous-year questions, solutions, assignments, and tutorials into a fast, mobile-friendly discovery experience.",
      story:
        "AKTU study material was scattered across group chats and Drive folders. I made StudyKarle’s catalog browsable without an account so students can check whether it has what they need before they pay. For example, they can open Year 2 → Semester 4 → Python Programming (BCC402) and see the notes folder and a listed sessional paper.\n\nThe key decision was to separate finding a resource from opening it. The catalog shows the subject, course code, and available materials; protected files still require approved access. I kept the existing page URLs so links students had already shared still point to the right subject.",
      stack: ["React", "Vite", "Node.js", "Express.js", "PostgreSQL", "Neon", "Knex.js", "Vercel", "Render"],
      year: "",
      links: {
        live: "https://www.studykarle.me/",
        source: "https://github.com/nitishdotdev/StudyKarle",
      },
      featured: true,
      categories: ["Fullstack", "Backend"],
      image: "/project-images/studykarle.webp",
      logo: "/project-logos/studykarle.svg",
    },
    {
      title: "CampusBus",
      blurb:
        "A multi-college transport app for students, drivers, and college transport teams. Try a simulated trip in the public demo.",
      story:
        "Students can find their bus, see its next stop, and get an ETA when tracking data supports one. Drivers manage assigned trips. College admins manage routes, assignments, and the fleet. The public demo uses simulated trips and ETAs; real-device GPS still needs a field test.",
      stack: ["Node.js", "PostgreSQL", "Neon", "Render", "Vercel"],
      year: "2026",
      links: {
        live: "https://mycampusbus.vercel.app/demo",
        source: "https://github.com/nitishdotdev/campus-bus",
      },
      status: "Live",
      featured: false,
      categories: ["Fullstack", "Backend"],
      image: "/project-images/campusbus.webp",
      logo: "/project-logos/campusbus.svg",
    },
    {
      title: "StudyCanvas",
      blurb:
        "An earlier digital note-writing web app built around a bagless student experience. It was the first step toward StudyKarle.",
      story:
        "This was an early product experiment in digital note-taking. Bringing study material into one focused digital place shaped the later move toward StudyKarle's academic resource platform.",
      stack: [],
      year: "",
      links: {
        live: "https://studycanvas.me",
      },
      status: "Earlier Project",
      featured: false,
      categories: ["Frontend"],
      image: "/project-images/studycanvas.webp",
    },
  ] as Project[],

  // Grouped skills shown in the Tech Stack section. Only defensible skills.
  skillGroups: {
    Languages: ["JavaScript", "TypeScript", "Java", "C", "C++", "Python", "DSA", "AI/ML"],
    Frontend: ["React", "HTML", "CSS", "Tailwind CSS", "Bootstrap"],
    Backend: ["Node.js", "Express.js", "REST APIs", "Authentication & Authorization", "Role-Based Access Control", "System Design"],
    Databases: ["PostgreSQL", "Neon", "Knex.js"],
    "DevOps & Tools": ["Git", "GitHub", "Vercel", "Render", "Postman", "Production Reliability"],
  } as Record<string, string[]>,

  // Add posts as { title, summary, date, url, readingTime }.
  writing: [] as Post[],

  // Add verified PRs as they are merged (see MY_INFO.md section 7).
  openSourceContributions: [
    {
      title: "Sync hero greeting with active audio language",
      repo: "fossasia/voxbento",
      prNumber: 1662,
      url: "https://github.com/fossasia/voxbento/pull/1662",
      status: "Merged",
      mergedAt: "2026-12-26T19:06:55Z",
      description: "Synchronized multilingual greetings on FOSSASIA's VoxBento homepage with the active audio channel, updated the AI indicator for translated audio, respected reduced-motion preferences, and added automated regression coverage.",
      technologies: ["JavaScript", "CSS", "HTML", "Internationalization", "Testing"],
    },
    {
      title: "Restore mobile navigation close icon",
      repo: "fossasia/voxbento",
      prNumber: 1664,
      url: "https://github.com/fossasia/voxbento/pull/1664",
      status: "Merged",
      mergedAt: "2026-12-26T19:06:45Z",
      description: "Fixed responsive navigation state synchronization on FOSSASIA's VoxBento homepage, including accessible labels and ARIA attributes, Escape dismissal, and keyboard focus restoration. Added automated regression coverage.",
      technologies: ["JavaScript", "CSS", "Accessibility", "ARIA", "Testing"],
    },
  ] as OpenSourceContribution[],

  github: {
    username: "nitishdotdev",
  },

  footerNote: "Built with care, one feature at a time.",
} as const;

export type Site = typeof site;
