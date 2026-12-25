"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Copy, Download,
  ExternalLink, FileText, Folder, Github, Globe2, GraduationCap, Layers3, Linkedin, Mail, MapPin,
  Plus, Search, Send, ShieldCheck, Sparkles, StickyNote, Trash2, X,
} from "lucide-react";
import { type AppId } from "@/data/apps";
import { faqItems, learningNotes, milestones, ownerProfile, projects, resumeFacts, skillGroups, type Project } from "@/data/portfolio";
import { searchItems } from "@/lib/search";
import { isStickyNoteArray, safeRead, safeWrite, storageKey, type StickyNote as StickyNoteData } from "@/lib/storage";
import { CertificationsApp, DrawingWhiteboardApp, GamesApp, GithubApp, MusicWindowApp, RetroSettingsApp, VoiceAssistantApp } from "@/components/apps/RetroApps";
import type { Environment } from "@/lib/storage";

export type PortfolioTheme = Environment;
export type AppContentProps = {
  appId: AppId;
  openApp: (id: AppId) => void;
  setTheme: (theme: PortfolioTheme) => void;
  theme: PortfolioTheme;
  showToast: (message: string) => void;
  lowMotion?: boolean;
  setLowMotion?: (value: boolean) => void;
  resetLayout?: () => void;
  companionVisible?: boolean;
  setCompanionVisible?: (value: boolean) => void;
  resetCompanion?: () => void;
  onResumeDownload?: () => void;
  onCelebrate?: () => void;
};

export function AppContent(props: AppContentProps) {
  switch (props.appId) {
    case "home": return <WelcomeApp {...props} />;
    case "projects": return <ProjectsApp />;
    case "resume": return <ResumeApp onResumeDownload={props.onResumeDownload} />;
    case "finder": return <FinderApp openApp={props.openApp} />;
    case "skills": return <SkillsApp />;
    case "journey": return <JourneyApp />;
    case "contact": return <ContactApp showToast={props.showToast} />;
    case "notes": return <WhiteboardApp showToast={props.showToast} />;
    case "whiteboard": return <DrawingWhiteboardApp showToast={props.showToast} />;
    case "browser": return <BrowserApp />;
    case "search": return <PortfolioSearchApp />;
    case "learn": return <LearnApp />;
    case "how-it-works": return <HowThisWorksApp />;
    case "certifications": return <CertificationsApp />;
    case "github": return <GithubApp />;
    case "voice": return <VoiceAssistantApp openApp={props.openApp} />;
    case "games": return <GamesApp onCelebrate={props.onCelebrate ?? (() => undefined)} />;
    case "music": return <MusicWindowApp />;
    case "settings": return <RetroSettingsApp
      theme={props.theme}
      setTheme={props.setTheme}
      lowMotion={props.lowMotion ?? false}
      setLowMotion={props.setLowMotion ?? (() => undefined)}
      resetLayout={props.resetLayout ?? (() => undefined)}
      companionVisible={props.companionVisible ?? true}
      setCompanionVisible={props.setCompanionVisible ?? (() => undefined)}
      resetCompanion={props.resetCompanion ?? (() => undefined)}
      showToast={props.showToast}
    />;
  }
}

function AppHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <header className="app-heading"><div><p className="app-eyebrow">{eyebrow}</p><h2>{title}</h2><p className="app-description">{description}</p></div>{action}</header>;
}

function WelcomeApp({ openApp }: AppContentProps) {
  const { name, education, location, intro } = ownerProfile;
  return (
    <div className="app-page welcome-page">
      <header className="welcome-banner">
        <div className="welcome-meta">
          <span><MapPin size={14} />{location}</span>
          <button onClick={() => openApp("contact")}>
            Open to internships &amp; opportunities <ArrowUpRight size={14} />
          </button>
        </div>
        <h2>Hey! I’m <em>{name}</em>.</h2>
        <p>I’m a Computer Science and Engineering student at {education.school}. {intro}</p>
        <div className="welcome-actions">
          <button className="button-primary" onClick={() => openApp("projects")}>Explore projects <ArrowUpRight size={16} /></button>
          <button className="button-secondary" onClick={() => openApp("resume")}>Open resume <FileText size={15} /></button>
        </div>
      </header>
      <section className="welcome-details">
        <h2>More than just writing code.</h2>
        <div className="welcome-lower">
          <article>
            <h3><GraduationCap size={17} />Education</h3>
            <p>{education.degree}<br />Expected graduation in {education.expectedGraduation}</p>
            <button className="text-link" onClick={() => openApp("journey")}>View journey <ArrowRight size={14} /></button>
          </article>
          <article>
            <h3><Layers3 size={16} />Current focus</h3>
            <p>I’m working on faster APIs and learning how to integrate AI models into web apps.</p>
            <button className="text-link" onClick={() => openApp("skills")}>See skills <ArrowRight size={14} /></button>
          </article>
          <article>
            <h3><Sparkles size={16} />Developer mindset</h3>
            <p>I break problems into small steps, learn by building and write code that others can maintain.</p>
            <button className="text-link" onClick={() => openApp("learn")}>Learning notes <ArrowRight size={14} /></button>
          </article>
        </div>
      </section>
      <TechStack />
    </div>
  );
}

function ProjectsApp() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Project>(projects[0]);
  const filters = ["All", ...Array.from(new Set(projects.map((project) => project.category)))];
  const visible = filter === "All" ? projects : projects.filter((project) => project.category === filter);
  return (
    <div className="app-page projects-page">
      <AppHeading eyebrow="SELECTED WORK" title="Projects" description="Case files from collaborative and personal builds. Individual roles are labeled where they remain unverified." />
      <div className="project-filters" role="group" aria-label="Filter projects">{filters.map((name) => <button className={filter === name ? "filter-active" : ""} key={name} onClick={() => { setFilter(name); const first = name === "All" ? projects[0] : projects.find((project) => project.category === name); if (first) setSelected(first); }}>{name}<span>{name === "All" ? projects.length : projects.filter((project) => project.category === name).length}</span></button>)}</div>
      <div className="project-layout">
        <div className="project-list" aria-label="Project cards">{visible.map((project) => <ProjectCard key={project.id} project={project} selected={selected.id === project.id} onSelect={() => setSelected(project)} />)}</div>
        <ProjectCaseFile project={selected} />
      </div>
    </div>
  );
}

function ProjectCard({ project, selected, onSelect }: { project: Project; selected: boolean; onSelect: () => void }) {
  return <button className={`project-card ${selected ? "project-card-selected" : ""} project-${project.accent}`} onClick={onSelect} aria-pressed={selected}>
    <span className="project-card-top"><span className="project-mark">{project.name.slice(0, 1)}</span><span className="project-category">{project.category}</span><ArrowUpRight size={15} /></span>
    <strong>{project.name}</strong><span className="project-subtitle">{project.subtitle}</span>
    <span className="project-tags">{project.tags.map((tag) => <small key={tag}>{tag}</small>)}</span>
  </button>;
}

function ProjectCaseFile({ project }: { project: Project }) {
  return <section className="case-file" aria-live="polite">
    <div className={`case-visual case-${project.accent}`}><div className="case-visual-grid" /><div className="case-visual-content"><span className="case-file-label">CASE FILE / {project.id.toUpperCase()}</span><strong>{project.name}</strong><span>{project.subtitle}</span><div className="case-orbit"><div className="case-orbit-inner" /><span className="case-node node-a" /><span className="case-node node-b" /><span className="case-node node-c" /></div></div></div>
    <div className="case-file-body"><div className="case-title-row"><div><p className="case-eyebrow">PROJECT BRIEF</p><h3>{project.name}</h3></div><span className={`evidence-pill ${project.id === "zora" ? "evidence-pending" : ""}`}><span />{project.id === "zora" ? "Evidence pending" : "Repository reviewed"}</span></div>
      <p className="case-problem">{project.problem}</p>
      <div className="case-role"><span>ROLE & OWNERSHIP</span><p>{project.role}</p></div>
      <div className="case-section"><h4>What the code shows</h4><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
      <div className="case-columns"><div className="case-section"><h4>Stack</h4><div className="stack-chips">{project.stack.map((item) => <span key={item}>{item}</span>)}</div></div><div className="case-section"><h4>One decision</h4><p>{project.decision}</p></div></div>
      <div className="case-section"><h4>Data flow</h4><ol>{project.dataFlow.map((step) => <li key={step}>{step}</li>)}</ol></div>
      <div className="case-limit"><ShieldCheck size={15} /><p><strong>Limit and evidence:</strong> {project.limitation}</p></div>
      <div className="case-evidence"><span>Evidence note</span><p>{project.evidence}</p></div>
      <div className="case-links">
        {project.repo && <a className="button-secondary" href={project.repo} target="_blank" rel="noopener noreferrer"><Github size={15} />Repository <ExternalLink size={13} /></a>}
        {project.demo && project.demoVerified && <a className="button-secondary" href={project.demo} target="_blank" rel="noopener noreferrer"><Globe2 size={15} />Live demo <ExternalLink size={13} /></a>}
        {project.demo && !project.demoVerified && <span className="link-pending">Demo link withheld until its availability is verified.</span>}
      </div>
    </div>
  </section>;
}

function ResumeApp({ onResumeDownload }: { onResumeDownload?: () => void }) {
  return <div className="resume-app app-page">
    <div className="resume-app-toolbar"><div><p className="app-eyebrow">DOCUMENT PREVIEW</p><h2>Resume.pdf</h2><span>Public copy · phone number removed</span></div><a className="button-primary" href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf`} download="Ayush_Verma_Resume.pdf" onClick={onResumeDownload}><Download size={15} />Download PDF</a></div>
    <div className="resume-viewer"><object data={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf#toolbar=0&navpanes=0`} type="application/pdf" aria-label="Ayush Verma resume PDF"><div className="resume-fallback"><FileText size={30} /><p>PDF preview is unavailable in this browser.</p><a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/resume.pdf`} target="_blank" rel="noopener noreferrer">Open or download the resume PDF</a></div></object></div>
    <p className="resume-note"><ShieldCheck size={14} />This public copy omits your phone number. Your original DOCX stays unchanged.</p>
  </div>;
}

function FinderApp({ openApp }: { openApp: (id: AppId) => void }) {
  const [folder, setFolder] = useState("Projects");
  const folderNames = ["Projects", "Education", "Certificates", "Resume", "Notes"];
  const certificates = [
    "Agentic AI Certified Foundations Associate (ORACLE).pdf",
    "AI Foundations Associate.pdf",
    "CertificateOfCompletion_What Is Generative AI.pdf",
    "Coursera  Introduction to Gen AI Learning path.pdf",
    "Coursera AI foundamental.pdf",
    "Coursera GOOGLE AI.pdf",
    "Coursera KJ0CZ9ZOOWQZ.pdf",
    "IBM GEN AI (EARN A DIGITAL CREDENTIAL).pdf",
    "MongoDB CRUD.pdf",
  ];
  return <div className="finder-layout">
    <aside className="finder-sidebar"><div className="finder-sidebar-heading"><Folder size={15} />Favorites</div>{folderNames.map((name) => <button key={name} className={folder === name ? "finder-selected" : ""} onClick={() => setFolder(name)}><Folder size={15} />{name}</button>)}</aside>
    <div className="finder-content"><div className="finder-toolbar"><span><ChevronLeft size={14} /><ChevronRight size={14} /></span><strong>{folder}</strong><span className="finder-path">AyushOS / {folder}</span></div>
      {folder === "Projects" && <div className="finder-grid">{projects.map((project) => <button className="finder-file" key={project.id} onClick={() => openApp("projects")}><span className={`finder-file-icon file-${project.accent}`}>{project.name.slice(0, 1)}</span><strong>{project.name}</strong><small>{project.category}</small></button>)}</div>}
      {folder === "Education" && <div className="finder-detail"><GraduationCap size={24} /><h3>{ownerProfile.education.degree}</h3><p>{ownerProfile.education.school}</p><span>{ownerProfile.education.start} – {ownerProfile.education.expectedGraduation} · expected</span><p>{resumeFacts.training}</p></div>}
      {folder === "Resume" && <button className="finder-file resume-finder-file" onClick={() => openApp("resume")}><span className="finder-file-icon file-cyan"><FileText size={22} /></span><strong>Ayush_Verma_Resume.pdf</strong><small>Preview or download</small></button>}
      {folder === "Certificates" && <div className="finder-grid certificate-finder-grid">{certificates.map((file) => <a className="finder-file" key={file} href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/certificates/${encodeURIComponent(file)}`} target="_blank" rel="noopener noreferrer"><span className="finder-file-icon file-amber"><Award size={22} /></span><strong>{file}</strong><small>PDF certificate</small></a>)}</div>}
      {folder === "Notes" && <div className="finder-detail"><StickyNote size={23} /><h3>Notes stay on this device</h3><p>Whiteboard notes are stored in this browser&apos;s local storage and are never sent to Ayush.</p><button className="text-link" onClick={() => openApp("notes")}>Open Whiteboard <ArrowRight size={14} /></button></div>}
    </div>
  </div>;
}

function SkillsApp() {
  return <div className="app-page skills-page"><TechStack /></div>;
}

function TechStack() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const categories = ["All", ...skillGroups.map((group) => group.name)];
  const visible = skillGroups.filter((group) => filter === "All" || group.name === filter);

  return (
    <section className="tech-stack">
      <p className="app-eyebrow">TECH STACK</p>
      <h2>Technologies I work with.</h2>
      <div className="project-filters" role="group" aria-label="Filter technologies">
        {categories.map((category) => (
          <button
            key={category}
            aria-pressed={filter === category}
            className={filter === category ? "filter-active" : ""}
            onClick={() => { setFilter(category); setSelected(null); }}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="skill-groups">
        {visible.map((group) => {
          const active = group.items.find((item) => item.name === selected);
          return (
            <section className="skill-group" key={group.name}>
              <h3>{group.name} <span>{group.items.length}</span></h3>
              <div className="skill-chips">
                {group.items.map((item) => (
                  <button
                    key={item.name}
                    aria-expanded={active === item}
                    onClick={() => setSelected(active === item ? null : item.name)}
                  >
                    {item.name}<ChevronRight size={12} />
                  </button>
                ))}
              </div>
              {active && <p role="status"><strong>{active.name}</strong> · {active.evidence}</p>}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function JourneyApp() {
  return <div className="app-page journey-page"><AppHeading eyebrow="EDUCATION & LEARNING" title="Journey" description="Confirmed milestones from college and training. No employment or awards are added." /><div className="timeline">{milestones.map((item, index) => <article className="timeline-item" key={item.year}><div className="timeline-rail"><span className={index === milestones.length - 1 ? "timeline-node future-node" : "timeline-node"} />{index < milestones.length - 1 && <span className="timeline-line" />}</div><div className="timeline-body"><span>{item.year} {index === milestones.length - 1 && <small>EXPECTED</small>}</span><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div></div>;
}

function ContactApp({ showToast }: { showToast: (message: string) => void }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(ownerProfile.contact.email);
      setCopyState("copied");
      showToast("Email copied");
    } catch {
      setCopyState("failed");
      showToast("Clipboard is unavailable; email is shown below");
    }
  };
  return <div className="app-page contact-page"><div className="contact-hero"><div className="contact-orb"><Send size={23} /></div><p className="app-eyebrow">START A CONVERSATION</p><h2>Have a project or<br /><em>opportunity in mind?</em></h2><p>For software engineering and full-stack opportunities, email is the most reliable way to reach me.</p></div>
    <div className="contact-email-card"><span className="contact-card-icon"><Mail size={18} /></span><div><span className="small-label">EMAIL</span><strong>{ownerProfile.contact.email}</strong></div><button className="copy-button" onClick={copyEmail} aria-label="Copy email address">{copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}{copyState === "copied" ? "Copied" : "Copy"}</button></div>
    {copyState === "failed" && <p className="copy-fallback" role="status">Copy is unavailable. Select this address and copy it: <strong>{ownerProfile.contact.email}</strong></p>}
    <div className="contact-links"><a className="contact-link-card" href={`mailto:${ownerProfile.contact.email}`}><span className="contact-social-icon mail-social"><Mail size={17} /></span><span><strong>Send an email</strong><small>Open your email app</small></span><ArrowUpRight size={15} /></a><a className="contact-link-card" href={ownerProfile.contact.github} target="_blank" rel="noopener noreferrer"><span className="contact-social-icon github-social"><Github size={17} /></span><span><strong>GitHub</strong><small>Repositories and code</small></span><ExternalLink size={14} /></a><a className="contact-link-card" href={ownerProfile.contact.linkedin} target="_blank" rel="noopener noreferrer"><span className="contact-social-icon linkedin-social"><Linkedin size={17} /></span><span><strong>LinkedIn</strong><small>Professional profile</small></span><ExternalLink size={14} /></a><a className="contact-link-card" href={ownerProfile.contact.leetcode} target="_blank" rel="noopener noreferrer"><span className="contact-social-icon leetcode-social"><BookOpen size={17} /></span><span><strong>LeetCode</strong><small>Coding problems and contests</small></span><ExternalLink size={14} /></a></div>
    <p className="contact-privacy"><ShieldCheck size={14} />No contact form is enabled. AyushOS does not store or transmit messages.</p>
  </div>;
}

function WhiteboardApp({ showToast }: { showToast: (message: string) => void }) {
  const [notes, setNotes] = useState<StickyNoteData[]>([]);
  const [ready, setReady] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const drag = useRef<{ id: string; pointerId: number; x: number; y: number; noteX: number; noteY: number } | null>(null);
  const colors: StickyNoteData["color"][] = ["blue", "violet", "amber"];
  useEffect(() => {
    // localStorage is only available after hydration; this initializes the client copy once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNotes(safeRead(window.localStorage, storageKey("notes"), isStickyNoteArray, []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) safeWrite(window.localStorage, storageKey("notes"), notes); }, [notes, ready]);
  const addNote = () => {
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const next: StickyNoteData = { id, text: "", color: colors[notes.length % colors.length], updatedAt: Date.now(), x: 18 + (notes.length % 3) * 24, y: 18 + (notes.length % 4) * 20 };
    setNotes((current) => [...current, next]);
    setEditingId(id);
  };
  const updateNote = (id: string, patch: Partial<StickyNoteData>) => setNotes((current) => current.map((note) => note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note));
  const deleteNote = (id: string) => setNotes((current) => current.filter((note) => note.id !== id));
  const resetNotes = () => {
    if (!window.confirm("Delete all notes stored on this device?")) return;
    setNotes([]);
    safeWrite(window.localStorage, storageKey("notes"), []);
    showToast("Whiteboard cleared");
  };
  const startDrag = (event: React.PointerEvent<HTMLDivElement>, note: StickyNoteData) => {
    if ((event.target as HTMLElement).closest("button")) return;
    drag.current = { id: note.id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, noteX: note.x ?? 0, noteY: note.y ?? 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const { id, x, y, noteX, noteY } = drag.current;
    updateNote(id, { x: Math.max(0, noteX + event.clientX - x), y: Math.max(0, noteY + event.clientY - y) });
  };
  return <div className="app-page whiteboard-page"><div className="whiteboard-heading"><div><p className="app-eyebrow">LOCAL WORKSPACE</p><h2>Whiteboard</h2><p className="app-description">Notes stay in this browser on this device. They are never sent to Ayush.</p></div><div><button className="button-secondary" onClick={resetNotes} disabled={!notes.length}><Trash2 size={14} />Reset</button><button className="button-primary" onClick={addNote}><Plus size={15} />New note</button></div></div>
    <div className="whiteboard-canvas" aria-label="Sticky notes workspace">{notes.length === 0 && <div className="whiteboard-empty"><span className="empty-note-stack"><StickyNote size={23} /></span><h3>A space for rough thoughts</h3><p>Add a note, then edit, recolor, move, or delete it.</p><button className="button-secondary" onClick={addNote}><Plus size={14} />Add your first note</button></div>}
      {notes.map((note) => <div className={`sticky-note sticky-${note.color}`} key={note.id} style={{ left: note.x ?? 18, top: note.y ?? 18 }}><div className="sticky-note-head" onPointerDown={(event) => startDrag(event, note)} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }}><span className="sticky-grip" aria-hidden="true">•••</span><div className="sticky-colors">{colors.map((color) => <button key={color} className={`sticky-color-dot ${color} ${note.color === color ? "color-current" : ""}`} onClick={() => updateNote(note.id, { color })} aria-label={`Change note color to ${color}`} />)}</div><button className="sticky-delete" onClick={() => deleteNote(note.id)} aria-label="Delete note"><X size={14} /></button></div><textarea maxLength={800} value={note.text} onChange={(event) => updateNote(note.id, { text: event.target.value })} onFocus={() => setEditingId(note.id)} aria-label="Edit sticky note" placeholder="Write a thought..." />{editingId === note.id && <span className="sticky-count">{note.text.length}/800</span>}</div>)}
    </div><p className="storage-explainer"><span className="online-dot" />Saved locally with a versioned key. Reset requires confirmation.</p>
  </div>;
}

function BrowserApp() {
  const links = [
    { id: "newsly-repo", label: "Newsly repository", url: "https://github.com/AnujShahdeo2204/News_Portal_G7", type: "Project" },
    { id: "newsly-demo", label: "Newsly live demo", url: "https://newsly-beta.vercel.app/", type: "Demo" },
    { id: "rail-repo", label: "RailGaadi / RailPulseAI", url: "https://github.com/ayush-verma-15/RailGaadi", type: "Project" },
    { id: "rail-demo", label: "RailGaadi live demo", url: "https://rail-gaadi-cyan.vercel.app/", type: "Demo" },
    { id: "github-profile", label: "GitHub profile", url: ownerProfile.contact.github, type: "Profile" },
    { id: "linkedin", label: "LinkedIn profile", url: ownerProfile.contact.linkedin, type: "Profile" },
    { id: "leetcode-profile", label: "LeetCode profile", url: ownerProfile.contact.leetcode, type: "Profile" },
  ];
  const [current, setCurrent] = useState("home");
  const [history, setHistory] = useState<string[]>(["home"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const navigate = (id: string) => { const next = [...history.slice(0, historyIndex + 1), id]; setHistory(next); setHistoryIndex(next.length - 1); setCurrent(id); };
  const goBack = () => { if (historyIndex <= 0) return; setHistoryIndex(historyIndex - 1); setCurrent(history[historyIndex - 1]); };
  const goForward = () => { if (historyIndex >= history.length - 1) return; setHistoryIndex(historyIndex + 1); setCurrent(history[historyIndex + 1]); };
  return <div className="browser-app"><div className="browser-toolbar"><button onClick={goBack} disabled={historyIndex <= 0} aria-label="Back"><ChevronLeft size={16} /></button><button onClick={goForward} disabled={historyIndex >= history.length - 1} aria-label="Forward"><ChevronRight size={16} /></button><button onClick={() => navigate("home")} aria-label="Home"><Globe2 size={15} /></button><div className="browser-address"><ShieldCheck size={13} /><span>{current === "home" ? "ayushos.local" : `ayushos.local/${current}`}</span><span>Safe preview</span></div></div><div className="browser-body"><aside className="browser-bookmarks"><p className="small-label">APPROVED LINKS</p>{links.map((link) => <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"><span className="bookmark-dot">↗</span><span>{link.label}<small>{link.type}</small></span><ExternalLink size={12} /></a>)}</aside><section className="browser-page-content">{current === "home" ? <><div className="browser-hero-icon"><Globe2 size={24} /></div><p className="app-eyebrow">AYUSH BROWSER</p><h2>Project bookmarks</h2><p>Choose an approved link from the sidebar. External sites open in a new tab; this panel does not fetch arbitrary URLs.</p><div className="browser-home-cards">{projects.map((project) => <button key={project.id} onClick={() => navigate(project.id)}><span className={`finder-file-icon file-${project.accent}`}>{project.name.slice(0, 1)}</span><strong>{project.name}</strong><small>Internal overview <ArrowRight size={12} /></small></button>)}</div></> : <BrowserProjectPage project={projects.find((project) => project.id === current)} onBack={goBack} />}</section></div></div>;
}

function BrowserProjectPage({ project, onBack }: { project?: Project; onBack: () => void }) {
  if (!project) return <div className="finder-empty"><h3>Page not found</h3><button className="text-link" onClick={onBack}>Go back</button></div>;
  return <div className="browser-project"><button className="text-link" onClick={onBack}><ChevronLeft size={14} />Back to bookmarks</button><p className="app-eyebrow">LOCAL PROJECT OVERVIEW</p><h2>{project.name}</h2><p>{project.problem}</p><h3>What the repository supports</h3><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><span className="evidence-pill"><span />Claims checked against available evidence</span></div>;
}

function PortfolioSearchApp() {
  const [query, setQuery] = useState("");
  const items = useMemo(() => faqItems.map((item, index) => ({ id: String(index), title: item.question, kind: "Portfolio answer", detail: item.answer, keywords: item.keywords })), []);
  const results = useMemo(() => query.trim() ? searchItems(query, items) : [], [items, query]);
  return <div className="app-page faq-page"><div className="faq-heading"><div className="faq-orb"><Search size={19} /></div><p className="app-eyebrow">LOCAL MODE · DETERMINISTIC</p><h2>Portfolio search</h2><p>Ask about approved portfolio facts. Search runs in your browser and uses keyword matching; no AI service is called.</p></div><label className="faq-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘RailPulse prediction’ or ‘contact’" aria-label="Search portfolio facts" /></label><div className="faq-samples"><span>Try</span>{["What is Newsly?", "Does RailPulseAI use ML?", "How do I contact Ayush?"].map((sample) => <button key={sample} onClick={() => setQuery(sample)}>{sample}</button>)}</div><div className="faq-results" aria-live="polite">{!query && <div className="faq-empty"><CircleHelp size={22} /><p>Search the verified portfolio notes to get started.</p></div>}{query && results.map((item) => <article className="faq-answer" key={item.id}><span><Sparkles size={13} />{item.kind}</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}{query && results.length === 0 && <div className="faq-empty"><CircleHelp size={22} /><p>No matching approved fact. Try another phrase or open Projects.</p></div>}</div></div>;
}

function LearnApp() {
  const [selected, setSelected] = useState(0);
  return <div className="app-page learn-page"><AppHeading eyebrow="SHORT NOTES" title="Learn" description="A few beginner-friendly explanations for ideas used in the portfolio." /><div className="learn-layout"><nav className="learn-topics" aria-label="Learning topics">{learningNotes.map((item, index) => <button className={selected === index ? "learn-topic-active" : ""} key={item.title} onClick={() => setSelected(index)}><BookOpen size={15} />{item.title}<ChevronRight size={13} /></button>)}</nav><article className="learn-note"><span className="learn-note-number">NOTE {String(selected + 1).padStart(2, "0")}</span><div className="learn-note-icon"><BookOpen size={19} /></div><h3>{learningNotes[selected]?.title}</h3><p>{learningNotes[selected]?.text}</p><div className="learn-language-note"><strong>In simple Hinglish</strong><p>{selected === 0 ? "State component ka current data hai. Jab state update hota hai, React UI ko naye data ke saath dobara render karta hai." : selected === 1 ? "Client request bhejta hai, server input validate karke kaam karta hai, phir status aur response bhejta hai." : selected === 2 ? "localStorage ek browser aur device tak limited hota hai. Ye shared database nahi, aur secrets ke liye safe jagah bhi nahi." : "Rule-based score fixed conditions follow karta hai. Trained model data se learned parameters use karta hai; dono ko same nahi kehna chahiye."}</p></div></article></div></div>;
}

function HowThisWorksApp() {
  return <div className="app-page how-page"><AppHeading eyebrow="REAL IMPLEMENTATION" title="How this works" description="A small map of the actual app structure and where state, rendering, and browser storage live." /><section className="architecture-card"><div className="architecture-heading"><span className="card-icon blue-icon"><Layers3 size={16} /></span><div><h3>Desktop and window flow</h3><p>One registry feeds the launcher, desktop, search, and dock.</p></div></div><div className="architecture-flow" role="img" aria-label="App registry to open app action to window reducer to focused window rendered by React"><FlowNode label="App registry" sub="data/apps.ts" /><span>→</span><FlowNode label="Open action" sub="openApp(appId)" /><span>→</span><FlowNode label="Window reducer" sub="window-manager.ts" /><span>→</span><FlowNode label="React window" sub="WindowFrame" /></div><div className="architecture-note"><strong>Window focus trace</strong><p>Open Projects → open Resume → minimize Resume → click Projects → restore Resume → close Resume. There is one window per app ID; reopening an existing app focuses or restores its original window.</p></div></section>
    <section className="runtime-lanes" aria-label="Where AyushOS code runs"><article><span>01 · SERVER</span><strong>Metadata and first render</strong><p>Next.js renders the initial page shell and metadata. There is no portfolio database.</p></article><article><span>02 · BROWSER</span><strong>Desktop interactions</strong><p>Windows, keyboard search, themes, notes, and contact copy run after the page loads.</p></article><article><span>03 · BUILD</span><strong>TypeScript and assets</strong><p>Next.js checks and bundles app code, CSS, and the original SVG wallpaper.</p></article></section>
    <div className="architecture-two"><section className="architecture-card"><div className="architecture-heading"><span className="card-icon violet-icon"><StickyNote size={16} /></span><div><h3>Notes stay local</h3><p>Versioned storage key, validation, and a reset path.</p></div></div><div className="mini-flow"><span>React state</span><b>↕</b><span>localStorage<br /><small>ayushos:v1:notes</small></span><b>×</b><span>No server</span></div><p className="architecture-caption">A note edit updates React state, then a guarded effect saves JSON. On load, malformed values fall back to an empty list.</p></section>
      <section className="architecture-card"><div className="architecture-heading"><span className="card-icon amber-icon"><Mail size={16} /></span><div><h3>Contact boundary</h3><p>Email and copy actions only.</p></div></div><div className="mini-flow"><span>Open mail app</span><b>→</b><span>Approved email</span></div><p className="architecture-caption">The clipboard API is tried after a click. If it fails, the address remains visible. No contact message is stored or sent by AyushOS.</p></section></div>
    <section className="architecture-card code-card"><div className="architecture-heading"><span className="card-icon cyan-icon"><BracesIcon /></span><div><h3>One app, one window</h3><p>The reducer checks for an existing app before creating a new window.</p></div></div><pre><code>{`const existing = state.windows.find(window => window.appId === action.appId);
if (existing) return focus(state, existing.id, true);

const window = { id: "window-" + app.id, appId: app.id, ... };
return { ...state, windows: [...state.windows, window] };`}</code></pre><p className="architecture-caption">Hinglish: Pehle app ID se existing window check hoti hai. Mil jaaye toh restore/focus; warna ek nayi window add hoti hai. Isi check se duplicate windows nahi banti.</p></section>
  </div>;
}

function BracesIcon() { return <span className="braces-glyph">{`{ }`}</span>; }
function FlowNode({ label, sub }: { label: string; sub: string }) { return <div className="flow-node"><strong>{label}</strong><small>{sub}</small></div>; }

