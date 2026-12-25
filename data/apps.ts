export type AppId =
  | "projects"
  | "skills"
  | "resume"
  | "certifications"
  | "journey"
  | "home"
  | "voice"
  | "games"
  | "notes"
  | "whiteboard"
  | "browser"
  | "contact"
  | "finder"
  | "github"
  | "music"
  | "learn"
  | "search"
  | "how-it-works"
  | "settings";

export type AppEntry = {
  id: AppId;
  title: string;
  subtitle: string;
  icon: string;
  keywords: string[];
  group: "Portfolio" | "Workspace" | "System";
  pinned?: boolean;
  defaultSize: { width: number; height: number };
};

export const appRegistry: AppEntry[] = [
  { id: "projects", title: "Projects", subtitle: "Explore verified project case files", icon: "projects", keywords: ["work", "newsly", "railpulseai", "railgaadi", "zora", "case studies"], group: "Portfolio", pinned: true, defaultSize: { width: 1000, height: 700 } },
  { id: "skills", title: "Skills", subtitle: "Technologies I work with", icon: "skills", keywords: ["technology", "stack", "tools", "languages"], group: "Portfolio", pinned: true, defaultSize: { width: 850, height: 620 } },
  { id: "resume", title: "Resume", subtitle: "View and download the PDF", icon: "resume", keywords: ["cv", "pdf", "experience", "education"], group: "Portfolio", pinned: true, defaultSize: { width: 900, height: 680 } },
  { id: "certifications", title: "Certifications", subtitle: "Verified credential records", icon: "certifications", keywords: ["certificates", "courses", "credentials"], group: "Portfolio", defaultSize: { width: 760, height: 540 } },
  { id: "journey", title: "Journey", subtitle: "Education and milestones", icon: "journey", keywords: ["timeline", "education", "college", "training"], group: "Portfolio", pinned: true, defaultSize: { width: 780, height: 600 } },
  { id: "home", title: "About Me", subtitle: "Profile and current focus", icon: "about", keywords: ["home", "about", "intro", "profile", "ayush"], group: "Portfolio", pinned: true, defaultSize: { width: 820, height: 620 } },
  { id: "voice", title: "Voice Demo", subtitle: "Local keyword portfolio assistant", icon: "voice", keywords: ["speech", "microphone", "assistant", "voice demo"], group: "Workspace", defaultSize: { width: 760, height: 590 } },
  { id: "games", title: "Games", subtitle: "Three original mini-games", icon: "games", keywords: ["snake", "memory", "typing", "play"], group: "Workspace", defaultSize: { width: 850, height: 660 } },
  { id: "notes", title: "Notes", subtitle: "Private notes saved on this device", icon: "notes", keywords: ["sticky", "idea", "local storage", "notebook"], group: "Workspace", defaultSize: { width: 820, height: 620 } },
  { id: "whiteboard", title: "Whiteboard", subtitle: "Draw, annotate, and export locally", icon: "whiteboard", keywords: ["canvas", "draw", "sketch", "export png"], group: "Workspace", defaultSize: { width: 920, height: 680 } },
  { id: "browser", title: "Browser", subtitle: "Approved project and profile links", icon: "browser", keywords: ["web", "links", "repositories", "demo"], group: "Workspace", defaultSize: { width: 920, height: 650 } },
  { id: "contact", title: "Contact", subtitle: "Email and approved profiles", icon: "contact", keywords: ["email", "linkedin", "github", "message"], group: "Portfolio", defaultSize: { width: 740, height: 550 } },
  { id: "finder", title: "Case Files", subtitle: "Browse project folders and evidence", icon: "case-files", keywords: ["files", "folders", "evidence", "projects", "certificates"], group: "Workspace", defaultSize: { width: 880, height: 640 } },
  { id: "github", title: "GitHub", subtitle: "Profile and verified repositories", icon: "github", keywords: ["source", "code", "repositories"], group: "Portfolio", defaultSize: { width: 760, height: 560 } },
  { id: "music", title: "Music Player", subtitle: "Play AyushOS tracks or your own", icon: "music", keywords: ["audio", "playlist", "local music"], group: "Workspace", defaultSize: { width: 720, height: 520 } },
  { id: "learn", title: "Learn", subtitle: "Short engineering notes", icon: "learn", keywords: ["react", "rest", "sql", "ai", "study"], group: "Workspace", defaultSize: { width: 790, height: 590 } },
  { id: "search", title: "Portfolio Search", subtitle: "Search local portfolio content", icon: "search", keywords: ["faq", "ask", "question", "assistant"], group: "Workspace", pinned: true, defaultSize: { width: 810, height: 610 } },
  { id: "how-it-works", title: "How It Works", subtitle: "Architecture and implementation notes", icon: "architecture", keywords: ["architecture", "reducer", "state", "storage", "source code"], group: "System", defaultSize: { width: 900, height: 650 } },
  { id: "settings", title: "Settings", subtitle: "Environment, motion, and desktop controls", icon: "settings", keywords: ["theme", "wallpaper", "reset", "preferences", "companion"], group: "System", pinned: true, defaultSize: { width: 780, height: 590 } },
];

export const defaultAppOrder: AppId[] = appRegistry.map((app) => app.id);
export const getApp = (id: AppId) => appRegistry.find((app) => app.id === id)!;
export const pinnedApps = appRegistry.filter((app) => app.pinned);
