"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Check, ChevronDown, ChevronLeft, Grid2X2, List, Maximize2, Minimize2, Search, Settings2, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { appRegistry, defaultAppOrder, getApp, type AppId } from "@/data/apps";
import { learningNotes, ownerProfile, projects, skillGroups } from "@/data/portfolio";
import { formatIST, lessonForDate } from "@/lib/time";
import { createInitialWindowState, getActiveWindow, windowReducer } from "@/lib/window-manager";
import { isTheme, safeRead, safeWrite, storageKey, type Environment } from "@/lib/storage";
import { AppContent } from "@/components/apps/AppContent";
import { MiniMusicPlayer, MusicPlayerProvider, useMusicPlayer } from "@/components/desktop/MusicPlayer";
import { PixelIcon } from "@/components/desktop/PixelIcon";
import { RetroCompanion, type CompanionMood, type CompanionPoint } from "@/components/desktop/RetroCompanion";
import { RetroWallpaper } from "@/components/desktop/RetroWallpaper";
import { searchItems, type SearchItem } from "@/lib/search";

const ENVIRONMENTS: { id: Environment; label: string; short: string }[] = [
  { id: "sunset", label: "Sunset valley", short: "Sunset" },
  { id: "day", label: "Pixel meadow", short: "Day" },
  { id: "night", label: "Moonlit hills", short: "Night" },
  { id: "cyber", label: "Cyber night", short: "Cyber" },
  { id: "classic", label: "Classic aurora", short: "Classic" },
];

function isAppOrder(value: unknown): value is AppId[] {
  if (!Array.isArray(value) || value.length !== defaultAppOrder.length) return false;
  return value.every((id) => typeof id === "string" && defaultAppOrder.includes(id as AppId)) && new Set(value).size === value.length;
}
function isCompanionPoint(value: unknown): value is CompanionPoint {
  if (!value || typeof value !== "object") return false;
  const point = value as CompanionPoint;
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}
function isBoolean(value: unknown): value is boolean { return typeof value === "boolean"; }

function readEnvironment(): Environment {
  const saved = safeRead(window.localStorage, storageKey("environment-v2"), isTheme, "sunset");
  if (saved !== "sunset") return saved;
  const old = safeRead(window.localStorage, storageKey("theme"), (value): value is "day" | "night" | "dark" => value === "day" || value === "night" || value === "dark", "sunset");
  return old === "dark" ? "classic" : old === "day" || old === "night" ? old : "sunset";
}

export function Desktop() {
  return <MusicPlayerProvider><DesktopExperience /></MusicPlayerProvider>;
}

function DesktopExperience() {
  const [windowState, dispatch] = useState(() => createInitialWindowState());
  const [theme, setThemeState] = useState<Environment>("sunset");
  const [themeReady, setThemeReady] = useState(false);
  const [lowMotion, setLowMotionState] = useState(false);
  const [appOrder, setAppOrder] = useState<AppId[]>(defaultAppOrder);
  const [orderReady, setOrderReady] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [bootOpen, setBootOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [clock, setClock] = useState<Date | null>(null);
  const [transmissionOpen, setTransmissionOpen] = useState(true);
  const [companionReady, setCompanionReady] = useState(false);
  const [companionVisible, setCompanionVisible] = useState(true);
  const [companionPosition, setCompanionPosition] = useState<CompanionPoint>({ x: 0, y: 0 });
  const [companionMood, setCompanionMood] = useState<CompanionMood>("idle");
  const [companionMessage, setCompanionMessage] = useState("");
  const [companionMessageOpen, setCompanionMessageOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLElement>(null);
  const toastTimer = useRef<number | null>(null);
  const companionTimer = useRef<number | null>(null);
  const activityTimer = useRef<number | null>(null);
  const { muted, toggleMute, playing, track } = useMusicPlayer();
  const dispatchAction = useCallback((action: Parameters<typeof windowReducer>[1]) => dispatch((state) => windowReducer(state, action)), []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2300);
  }, []);

  const react = useCallback((mood: CompanionMood, message = "") => {
    setCompanionMood(mood);
    if (message) { setCompanionMessage(message); setCompanionMessageOpen(true); }
    if (companionTimer.current) window.clearTimeout(companionTimer.current);
    companionTimer.current = window.setTimeout(() => {
      setCompanionMood((current) => current === "sleeping" ? current : "idle");
      setCompanionMessageOpen(false);
    }, 3600);
  }, []);

  const openApp = useCallback((appId: AppId) => {
    dispatchAction({ type: "open", appId });
    setLauncherOpen(false);
    setPaletteOpen(false);
    setThemeMenuOpen(false);
    setCalendarOpen(false);
    if (appId === "projects" || appId === "finder") react("point", "Try opening a project folder.");
    else if (appId === "resume") react("wave", "Need my résumé? I've got you!");
    else if (appId === "games") react("happy", "Pick a game and give it a go.");
    else if (appId === "voice") react("thinking", "Ask me about the portfolio.");
    else react("idle");
  }, [dispatchAction, react]);

  const setTheme = useCallback((next: Environment) => {
    setThemeState(next);
    const label = ENVIRONMENTS.find((item) => item.id === next)?.label ?? next;
    react("happy", `New scene: ${label}.`);
  }, [react]);

  const setLowMotion = useCallback((value: boolean) => {
    setLowMotionState(value);
    document.documentElement.dataset.lowMotion = value ? "true" : "false";
    safeWrite(window.localStorage, storageKey("low-motion-v2"), value);
  }, []);

  const saveCompanionVisibility = useCallback((value: boolean) => {
    setCompanionVisible(value);
    safeWrite(window.localStorage, storageKey("companion-visible-v2"), value);
    if (value) react("wave", "I'm back. Want to explore?");
  }, [react]);

  const clampCompanion = useCallback((point: CompanionPoint) => {
    const x = Math.max(8, Math.min(window.innerWidth - 145, point.x));
    const y = Math.max(70, Math.min(window.innerHeight - 235, point.y));
    setCompanionPosition({ x, y });
  }, []);

  const resetCompanion = useCallback(() => {
    clampCompanion({ x: window.innerWidth - 185, y: window.innerHeight - 250 });
    react("wave", "Right here!");
  }, [clampCompanion, react]);

  const resetLayout = useCallback(() => {
    setAppOrder(defaultAppOrder);
    safeWrite(window.localStorage, storageKey("grid-order-v2"), defaultAppOrder);
    showToast("Icon layout reset");
  }, [showToast]);

  const finishBoot = useCallback(() => {
    safeWrite(window.localStorage, storageKey("bootSeen"), true);
    setBootOpen(false);
  }, []);

  useEffect(() => {
    // Preferences are read after hydration so server and browser markup agree.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(readEnvironment());
    setThemeReady(true);
    setLowMotionState(safeRead(window.localStorage, storageKey("low-motion-v2"), isBoolean, false));
    setAppOrder(safeRead(window.localStorage, storageKey("grid-order-v2"), isAppOrder, defaultAppOrder));
    setOrderReady(true);
    const savedVisible = safeRead(window.localStorage, storageKey("companion-visible-v2"), isBoolean, true);
    const savedPosition = safeRead(window.localStorage, storageKey("companion-position-v2"), isCompanionPoint, { x: window.innerWidth - 185, y: window.innerHeight - 250 });
    setCompanionVisible(savedVisible);
    setCompanionPosition({ x: Math.max(8, Math.min(window.innerWidth - 145, savedPosition.x)), y: Math.max(70, Math.min(window.innerHeight - 235, savedPosition.y)) });
    setCompanionReady(true);
    if (!safeRead(window.localStorage, storageKey("bootSeen"), isBoolean, false)) setBootOpen(true);
    document.documentElement.dataset.lowMotion = safeRead(window.localStorage, storageKey("low-motion-v2"), isBoolean, false) ? "true" : "false";
  }, []);

  useEffect(() => {
    if (!companionReady || !companionVisible || bootOpen) return;
    if (safeRead(window.localStorage, storageKey("companion-greeted-v2"), isBoolean, false)) return;
    // Let the entrance spring settle before the first wave.
    const greeting = window.setTimeout(() => {
      react("wave", "Start with Projects to see what I’ve built!");
      safeWrite(window.localStorage, storageKey("companion-greeted-v2"), true);
    }, 350);
    return () => window.clearTimeout(greeting);
  }, [bootOpen, companionReady, companionVisible, react]);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.dataset.theme = theme;
    safeWrite(window.localStorage, storageKey("environment-v2"), theme);
  }, [theme, themeReady]);

  useEffect(() => {
    if (orderReady) safeWrite(window.localStorage, storageKey("grid-order-v2"), appOrder);
  }, [appOrder, orderReady]);

  useEffect(() => {
    if (companionReady) safeWrite(window.localStorage, storageKey("companion-position-v2"), companionPosition);
  }, [companionPosition, companionReady]);

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      dispatchAction({ type: "viewport", width, height });
    });
    observer.observe(workspace);
    return () => observer.disconnect();
  }, [dispatchAction]);

  useEffect(() => {
    const tick = () => setClock(new Date());
    tick();
    const timer = window.setInterval(tick, 15_000);
    const resize = () => clampCompanion(companionPosition);
    window.addEventListener("resize", resize);
    const visibility = () => { document.documentElement.dataset.pageHidden = document.hidden ? "true" : "false"; };
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => { window.clearInterval(timer); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", visibility); };
  }, [clampCompanion, companionPosition]);

  useEffect(() => {
    if (!bootOpen) return;
    const timer = window.setTimeout(finishBoot, 2450);
    return () => window.clearTimeout(timer);
  }, [bootOpen, finishBoot]);

  useEffect(() => {
    if (playing) return;
    const touchActivity = () => {
      if (activityTimer.current) window.clearTimeout(activityTimer.current);
      if (companionMood === "sleeping") setCompanionMood("idle");
      activityTimer.current = window.setTimeout(() => setCompanionMood("sleeping"), 60_000);
    };
    window.addEventListener("pointerdown", touchActivity, { passive: true });
    window.addEventListener("keydown", touchActivity);
    activityTimer.current = window.setTimeout(() => setCompanionMood("sleeping"), 60_000);
    return () => { window.removeEventListener("pointerdown", touchActivity); window.removeEventListener("keydown", touchActivity); if (activityTimer.current) window.clearTimeout(activityTimer.current); };
  }, [companionMood, playing]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    if (companionTimer.current) window.clearTimeout(companionTimer.current);
  }, []);

  const activeWindow = getActiveWindow(windowState);
  const time = clock ? formatIST(clock) : { time: "--:--", date: "", day: "" };
  const lesson = clock ? lessonForDate(learningNotes, clock) : learningNotes[0];
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const command = event.ctrlKey || event.metaKey;
      if (event.key === "Escape") {
        if (bootOpen) finishBoot();
        else if (paletteOpen) setPaletteOpen(false);
        else if (launcherOpen) setLauncherOpen(false);
        else if (themeMenuOpen) setThemeMenuOpen(false);
        else if (calendarOpen) setCalendarOpen(false);
        return;
      }
      if (command && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
        setLauncherOpen(false);
        setThemeMenuOpen(false);
      } else if (command && event.key.toLowerCase() === "w" && activeWindow) {
        event.preventDefault();
        dispatchAction({ type: "close", id: activeWindow.id });
      } else if (command && event.key.toLowerCase() === "m" && activeWindow) {
        event.preventDefault();
        dispatchAction({ type: "minimize", id: activeWindow.id });
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [activeWindow, bootOpen, calendarOpen, dispatchAction, finishBoot, launcherOpen, paletteOpen, themeMenuOpen]);
  const searchCatalog = useMemo<SearchItem[]>(() => [
    ...appRegistry.map((app) => ({ id: app.id, title: app.title, kind: "App", keywords: app.keywords, detail: app.subtitle, appId: app.id })),
    ...skillGroups.flatMap((group) => group.items.map((skill) => ({ id: `skill-${skill.name}`, title: skill.name, kind: "Skill", keywords: [group.name, "skill", "technology"], detail: skill.evidence, appId: "skills" }))),
    ...projects.map((project) => ({ id: `project-${project.id}`, title: project.name, kind: "Project", keywords: project.tags, detail: project.subtitle, appId: "projects" })),
    ...ownerProfile.targetRoles.map((role) => ({ id: `role-${role}`, title: role, kind: "Target role", keywords: ["career", "target"], detail: "Target role", appId: "contact" })),
  ], []);

  const reorder = useCallback((id: AppId, target: number) => {
    setAppOrder((current) => {
      const from = current.indexOf(id);
      if (from < 0) return current;
      const to = Math.max(0, Math.min(current.length - 1, target));
      if (to === from) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const dropIcon = useCallback((id: AppId, clientX: number, clientY: number) => {
    const grid = gridRef.current;
    if (!grid) return;
    const rect = grid.getBoundingClientRect();
    const style = window.getComputedStyle(grid);
    const columns = style.gridTemplateColumns.split(" ").length;
    const rowHeight = Number.parseFloat(style.gridAutoRows) || 94;
    const gap = Number.parseFloat(style.rowGap) || 0;
    const cellWidth = rect.width / columns;
    const column = Math.max(0, Math.min(columns - 1, Math.floor((clientX - rect.left) / cellWidth)));
    const row = Math.max(0, Math.floor((clientY - rect.top) / (rowHeight + gap)));
    reorder(id, row * columns + column);
  }, [reorder]);

  const onPointerLook = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const x = Math.max(-2, Math.min(2, ((event.clientX / window.innerWidth) - .5) * 4));
    const y = Math.max(-1, Math.min(1, ((event.clientY / window.innerHeight) - .5) * 2));
    event.currentTarget.style.setProperty("--look-x", `${x}px`);
    event.currentTarget.style.setProperty("--look-y", `${y}px`);
  };

  const onResumeDownload = () => react("happy", "Nice! Your résumé is on its way.");
  const onCelebrate = () => react("celebrate", "High score! That's a new personal best.");
  const closeActive = () => { if (activeWindow) dispatchAction({ type: "close", id: activeWindow.id }); };

  return <main className="os-shell retro-shell" aria-label="AyushOS portfolio desktop" onPointerMove={onPointerLook}>
    <RetroWallpaper theme={theme} />
    <div className="wallpaper-vignette" aria-hidden="true" />
    <SystemBar
      time={time.time}
      date={time.date}
      themeOpen={themeMenuOpen}
      theme={theme}
      hasActiveWindow={Boolean(activeWindow)}
      muted={muted}
      onOpenApp={openApp}
      onLauncher={() => { setLauncherOpen((value) => !value); setPaletteOpen(false); }}
      onSearch={() => { setPaletteOpen(true); setLauncherOpen(false); setThemeMenuOpen(false); }}
      onThemeMenu={() => setThemeMenuOpen((value) => !value)}
      onMute={toggleMute}
      onCalendar={() => setCalendarOpen((value) => !value)}
      onSettings={() => openApp("settings")}
      onBack={closeActive}
    />

    <section ref={workspaceRef} className="desktop-workspace retro-workspace" aria-label="AyushOS desktop">
      <div className="desktop-caption"><span className="desktop-caption-led" /><span>AYUSH VERMA</span><b>PERSONAL WORKSPACE</b><span className="desktop-caption-line" /></div>
      <div className="desktop-grid-scroll" aria-label="Application area">
        <motion.div ref={gridRef} className="retro-app-grid" aria-label={`${appOrder.length} desktop applications`} layout>
          {appOrder.map((id, index) => {
            const app = getApp(id);
            const open = windowState.windows.some((window) => window.appId === id && !window.minimized);
            const minimized = windowState.windows.some((window) => window.appId === id && window.minimized);
            return <DesktopAppIcon
              key={id}
              appId={id}
              title={app.title}
              subtitle={app.subtitle}
              index={index}
              open={open}
              minimized={minimized}
              onOpen={() => openApp(id)}
              onDrop={dropIcon}
              onMoveBy={(delta) => reorder(id, index + delta)}
            />;
          })}
        </motion.div>
      </div>
      <header className="portfolio-intro">
        <h1>
          <span className="portfolio-hello">Hey, I’m</span>{" "}
          <Image className="portfolio-name" src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/ayush-verma.svg`} width={522} height={78} alt={ownerProfile.name} loading="eager" />
        </h1>
        <p>Welcome to my portfolio!</p>
      </header>
      <CompactTransmission title={lesson?.title ?? ""} text={lesson?.text ?? ""} visible={transmissionOpen} onDismiss={() => setTransmissionOpen(false)} onRestore={() => setTransmissionOpen(true)} onOpenLearn={() => openApp("learn")} />

      <AnimatePresence initial={false}>
        {windowState.windows.map((item) => {
          const app = getApp(item.appId);
          return <WindowFrame
            key={item.id}
            current={item}
            appTitle={app.title}
            active={item.id === windowState.activeId && !item.minimized}
            mobile={windowState.viewport.width < 760}
            zIndex={120 + Math.max(0, windowState.focusOrder.indexOf(item.id))}
            dispatch={dispatchAction}
            openApp={openApp}
            setTheme={setTheme}
            theme={theme}
            showToast={showToast}
            lowMotion={lowMotion}
            setLowMotion={setLowMotion}
            resetLayout={resetLayout}
            companionVisible={companionVisible}
            setCompanionVisible={saveCompanionVisibility}
            resetCompanion={resetCompanion}
            onResumeDownload={onResumeDownload}
            onCelebrate={onCelebrate}
          />;
        })}
      </AnimatePresence>
    </section>

    <Taskbar windows={windowState.windows} activeId={windowState.activeId} onLauncher={() => setLauncherOpen((value) => !value)} onRestore={(id) => dispatch((state) => windowReducer(state, { type: "restore", id }))} onFocus={(id) => dispatch((state) => windowReducer(state, { type: "focus", id }))} />
    <MiniMusicPlayer />
    <RetroCompanion
      ready={companionReady}
      visible={companionVisible}
      mood={playing && companionMood === "sleeping" ? "idle" : companionMood}
      beatMs={playing ? 60_000 / (track.bpm ?? 100) : undefined}
      lowMotion={lowMotion}
      message={companionMessageOpen ? companionMessage : ""}
      position={companionPosition}
      onHide={() => saveCompanionVisibility(false)}
      onShow={() => saveCompanionVisibility(true)}
      onMove={clampCompanion}
      onReset={resetCompanion}
      onInteract={() => react("wave", "Want to explore what I've built?")}
      onDismissMessage={() => setCompanionMessageOpen(false)}
    />

    {launcherOpen && <Launcher onOpen={openApp} onClose={() => setLauncherOpen(false)} />}
    {paletteOpen && <CommandPalette items={searchCatalog} onOpen={(id) => openApp(id)} onClose={() => setPaletteOpen(false)} />}
    {themeMenuOpen && <EnvironmentMenu theme={theme} onSelect={setTheme} onClose={() => setThemeMenuOpen(false)} />}
    {calendarOpen && <CalendarPopover date={clock ?? new Date()} onClose={() => setCalendarOpen(false)} />}
    {bootOpen && <BootIntro onFinish={finishBoot} onProjects={() => { finishBoot(); openApp("projects"); }} />}
    <AnimatePresence>{toast && <motion.div className="retro-toast" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}><Check size={15} />{toast}</motion.div>}</AnimatePresence>
    <span className="sr-only" aria-live="polite">{activeWindow ? `${getApp(activeWindow.appId).title} is active` : "Desktop ready"}</span>
  </main>;
}

function DesktopAppIcon({ appId, title, subtitle, index, open, minimized, onOpen, onDrop, onMoveBy }: {
  appId: AppId; title: string; subtitle: string; index: number; open: boolean; minimized: boolean;
  onOpen: () => void; onDrop: (id: AppId, x: number, y: number) => void; onMoveBy: (delta: number) => void;
}) {
  const start = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const moved = useRef(false);
  return <motion.button
    className={`retro-app-icon ${open ? "app-icon-open" : ""} ${minimized ? "app-icon-minimized" : ""}`}
    layout
    initial={{ opacity: 0, y: 8, scale: .88 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay: Math.min(index * .035, .5), type: "spring", damping: 18, stiffness: 220 }}
    onPointerDown={(event) => {
      moved.current = false;
      start.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={(event) => {
      const origin = start.current;
      if (!origin || origin.pointerId !== event.pointerId) return;
      if (Math.abs(event.clientX - origin.x) + Math.abs(event.clientY - origin.y) > 10) moved.current = true;
    }}
    onPointerUp={(event) => {
      const wasMoved = moved.current;
      start.current = null;
      if (wasMoved) onDrop(appId, event.clientX, event.clientY);
    }}
    onClick={() => {
      if (moved.current) { moved.current = false; return; }
      onOpen();
    }}
    onKeyDown={(event) => {
      if (event.altKey && event.key.startsWith("Arrow")) {
        event.preventDefault();
        const parent = event.currentTarget.parentElement;
        const columns = parent ? window.getComputedStyle(parent).gridTemplateColumns.split(" ").length : 6;
        onMoveBy(event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -columns : columns);
      }
    }}
    aria-label={`Open ${title} — ${subtitle}`}
    aria-pressed={open}
    title={`${title} · ${subtitle} · drag to rearrange`}
  >
    <span className="desktop-icon-art"><PixelIcon name={appId} className="pixel-icon" /></span>
    <span className="desktop-icon-title">{title}</span>
    <span className="desktop-icon-subtitle">{subtitle}</span>
  </motion.button>;
}

function SystemBar({ time, date, themeOpen, theme, hasActiveWindow, muted, onOpenApp, onLauncher, onSearch, onThemeMenu, onMute, onCalendar, onSettings, onBack }: {
  time: string; date: string; themeOpen: boolean; theme: Environment; hasActiveWindow: boolean; muted: boolean;
  onOpenApp: (id: AppId) => void; onLauncher: () => void; onSearch: () => void; onThemeMenu: () => void;
  onMute: () => void; onCalendar: () => void; onSettings: () => void; onBack: () => void;
}) {
  const links: { label: string; id: AppId }[] = [{ label: "Work", id: "projects" }, { label: "Skills", id: "skills" }, { label: "Proof", id: "finder" }, { label: "Journey", id: "journey" }];
  return <header className="system-bar retro-system-bar">
    <div className="system-left">
      <button className="brand-mark retro-brand" aria-label="Open AyushOS app launcher" onClick={onLauncher}><span>AV</span></button>
      <span className="system-brand retro-wordmark">AYUSH OS</span>
      <span className="bar-divider" />
      <nav className="retro-nav" aria-label="Portfolio shortcuts">{links.map((link) => <button key={link.id} onClick={() => onOpenApp(link.id)}>{link.label}</button>)}</nav>
      <button className="bar-search retro-search-button" onClick={onSearch} aria-label="Search apps and portfolio"><Search size={15} /><span>Search</span><kbd>⌘ K</kbd></button>
    </div>
    <div className="system-right">
      {hasActiveWindow && <button className="mobile-back" onClick={onBack} aria-label="Return to desktop"><ChevronLeft size={15} />Back</button>}
      <button className="theme-menu-button" onClick={onThemeMenu} aria-expanded={themeOpen} aria-haspopup="menu"><span className={`tiny-scene tiny-scene-${theme}`} /><span className="theme-menu-label">{ENVIRONMENTS.find((item) => item.id === theme)?.short}</span><ChevronDown size={12} /></button>
      <button className="system-sound" onClick={onMute} aria-label={muted ? "Unmute local music" : "Mute local music"} title={muted ? "Unmute local audio" : "Mute local audio"}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      <span className="system-local-badge"><i />LOCAL</span>
      <button className="clock-button retro-clock" onClick={onCalendar} aria-label={`Open calendar, ${date}, ${time}`}><span className="clock-date">{date}</span><span className="clock-time">{time}</span><ChevronDown size={12} /></button>
      <button className="system-settings" onClick={onSettings} aria-label="Open Settings"><Settings2 size={16} /></button>
    </div>
  </header>;
}

function WindowFrame({ current, appTitle, active, mobile, zIndex, dispatch, openApp, setTheme, theme, showToast, lowMotion, setLowMotion, resetLayout, companionVisible, setCompanionVisible, resetCompanion, onResumeDownload, onCelebrate }: {
  current: ReturnType<typeof createInitialWindowState>["windows"][number]; appTitle: string; active: boolean; mobile: boolean; zIndex: number;
  dispatch: React.Dispatch<Parameters<typeof windowReducer>[1]>; openApp: (id: AppId) => void; setTheme: (theme: Environment) => void;
  theme: Environment; showToast: (message: string) => void; lowMotion: boolean; setLowMotion: (value: boolean) => void; resetLayout: () => void;
  companionVisible: boolean; setCompanionVisible: (value: boolean) => void; resetCompanion: () => void; onResumeDownload: () => void; onCelebrate: () => void;
}) {
  const reduceMotion = useReducedMotion() || lowMotion;
  const toggleSize = () => dispatch({ type: "toggle-maximize", id: current.id });
  const drag = useRef<{ x: number; y: number; originX: number; originY: number; pointerId: number } | null>(null);
  const resize = useRef<{ x: number; y: number; width: number; height: number; pointerId: number } | null>(null);
  const start = (event: React.PointerEvent<HTMLDivElement>) => {
    if (mobile || current.maximized || (event.target as HTMLElement).closest("button")) return;
    dispatch({ type: "focus", id: current.id });
    drag.current = { x: event.clientX, y: event.clientY, originX: current.bounds.x, originY: current.bounds.y, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    dispatch({ type: "move", id: current.id, x: drag.current.originX + event.clientX - drag.current.x, y: drag.current.originY + event.clientY - drag.current.y });
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaY = event.clientY - start.y;
    if (deltaY < -4 && start.originY + deltaY <= 0) toggleSize();
  };
  const startResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    dispatch({ type: "focus", id: current.id });
    resize.current = { x: event.clientX, y: event.clientY, width: current.bounds.width, height: current.bounds.height, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const resizeWindow = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (resize.current?.pointerId !== event.pointerId) return;
    dispatch({ type: "resize", id: current.id, width: resize.current.width + event.clientX - resize.current.x, height: resize.current.height + event.clientY - resize.current.y });
  };
  const keyboardMove = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (mobile || !event.altKey || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    const step = event.shiftKey ? 40 : 12;
    dispatch({ type: "move", id: current.id, x: current.bounds.x + (event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0), y: current.bounds.y + (event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0) });
  };
  const full = mobile || current.maximized;
  return <motion.section
    className={`os-window retro-window ${active ? "window-active" : ""} ${full ? "window-maximized" : ""} ${current.minimized ? "window-minimized" : ""} ${mobile && !active ? "window-mobile-inactive" : ""}`}
    style={full
      ? { inset: 0, zIndex }
      : { left: current.bounds.x, top: current.bounds.y, width: current.bounds.width, height: current.bounds.height, zIndex }}
    initial={reduceMotion ? false : { opacity: 0, y: "35%" }}
    animate={current.minimized ? { opacity: 0, y: "35%" } : { opacity: 1, y: "0%" }}
    exit={{ opacity: 0, y: "8%", transition: { duration: reduceMotion ? 0 : .14 } }}
    transition={{ duration: reduceMotion ? 0 : .32, ease: [.22, 1, .36, 1] }}
    onPointerDown={() => dispatch({ type: "focus", id: current.id })}
    aria-labelledby={`${current.id}-title`}
    role="region"
    tabIndex={current.minimized ? -1 : 0}
    data-active={active}
    aria-hidden={current.minimized || (mobile && !active)}
  >
    <div
      className="window-titlebar retro-window-titlebar"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={endDrag}
      onPointerCancel={() => { drag.current = null; }}
      onDoubleClick={(event) => {
        if (!mobile && !(event.target as HTMLElement).closest("button")) toggleSize();
      }}
      onKeyDown={keyboardMove}
      tabIndex={0}
      aria-label={full ? `${appTitle} window` : `${appTitle} window. Use Alt and arrow keys to move.`}
    >
      <div className="window-traffic">
        <button className="traffic-close" onClick={() => dispatch({ type: "close", id: current.id })} aria-label={`Close ${appTitle}`}><X size={11} /></button>
        <button className="traffic-minimize" onClick={() => dispatch({ type: "minimize", id: current.id })} aria-label={`Minimize ${appTitle}`}><Minimize2 size={11} /></button>
        {!mobile && <button className="traffic-maximize" onClick={toggleSize} aria-label={`${full ? "Restore" : "Maximize"} ${appTitle}`} title={full ? "Restore window" : "Maximize window"}>
          {full ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
        </button>}
      </div>
      <div className="window-title"><PixelIcon name={current.appId} size={25} /><strong id={`${current.id}-title`}>{appTitle}</strong></div>
      <span className="window-title-hint">AYUSHOS / FILE WINDOW</span>
    </div>
    <div className="window-content" key={current.appId}><AppContent
      appId={current.appId}
      openApp={openApp}
      setTheme={setTheme}
      theme={theme}
      showToast={showToast}
      lowMotion={lowMotion}
      setLowMotion={setLowMotion}
      resetLayout={resetLayout}
      companionVisible={companionVisible}
      setCompanionVisible={setCompanionVisible}
      resetCompanion={resetCompanion}
      onResumeDownload={onResumeDownload}
      onCelebrate={onCelebrate}
    /></div>
    {!full && <button className="window-resize retro-window-resize" onPointerDown={startResize} onPointerMove={resizeWindow} onPointerUp={() => { resize.current = null; }} aria-label={`Resize ${appTitle} window`}><i /></button>}
    {mobile && active && <span className="sr-only">Active mobile app. Use the Back button in the top bar to return to the desktop.</span>}
  </motion.section>;
}

function Taskbar({ windows, activeId, onLauncher, onRestore, onFocus }: {
  windows: ReturnType<typeof createInitialWindowState>["windows"]; activeId: string | null; onLauncher: () => void; onRestore: (id: string) => void; onFocus: (id: string) => void;
}) {
  const visible = windows.filter((item) => item.minimized || item.id === activeId);
  return <nav className="retro-taskbar" aria-label="Window taskbar"><button className="taskbar-start" onClick={onLauncher} aria-label="Open app menu"><Grid2X2 size={16} /><span>Start</span></button>{visible.length > 0 && <span className="taskbar-divider" />}{visible.map((item) => { const app = getApp(item.appId); return <button key={item.id} className={`taskbar-window ${item.id === activeId ? "taskbar-active" : ""} ${item.minimized ? "taskbar-minimized" : ""}`} onClick={() => item.minimized ? onRestore(item.id) : onFocus(item.id)} title={`${item.minimized ? "Restore" : "Focus"} ${app.title}`}><PixelIcon name={item.appId} size={19} /><span>{app.title}</span></button>; })}</nav>;
}

function CompactTransmission({ title, text, visible, onDismiss, onRestore, onOpenLearn }: { title: string; text: string; visible: boolean; onDismiss: () => void; onRestore: () => void; onOpenLearn: () => void }) {
  if (!visible) return <button className="transmission-restore" onClick={onRestore}>DAILY TRANSMISSION <span>Open</span></button>;
  return <aside className="compact-transmission" aria-label="Daily engineering transmission"><div className="transmission-title"><span className="transmission-led" />DAILY TRANSMISSION<button onClick={onDismiss} aria-label="Dismiss daily transmission"><X size={12} /></button></div><button className="transmission-content" onClick={onOpenLearn}><strong>{title}</strong><span>{text}</span><small>Open Learning Notes <span>↗</span></small></button></aside>;
}

function Launcher({ onOpen, onClose }: { onOpen: (id: AppId) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const matches = useMemo(() => query ? searchItems(query, appRegistry.map((app) => ({ ...app, kind: app.group, detail: app.subtitle }))) : appRegistry, [query]);
  return <div className="launcher-backdrop retro-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><motion.section className="launcher-panel retro-launcher" initial={{ opacity: 0, y: -10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} role="dialog" aria-modal="true" aria-label="AyushOS application menu">
    <div className="retro-launcher-title"><span><PixelIcon name="home" size={29} />AYUSH OS / APPS</span><div><button onClick={() => setView(view === "grid" ? "list" : "grid")} aria-label={`Switch to ${view === "grid" ? "list" : "grid"} view`}><List size={15} /></button><button onClick={onClose} aria-label="Close app launcher"><X size={16} /></button></div></div>
    <label className="launcher-search retro-launcher-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a file or application" autoFocus /><kbd>ESC</kbd></label>
    <div className={`launcher-grid retro-launcher-grid ${view === "list" ? "launcher-list" : ""}`}>{matches.map((app) => <button key={app.id} className="launcher-app retro-launcher-app" onClick={() => onOpen(app.id)}><PixelIcon name={app.id} size={38} /><span><strong>{app.title}</strong><small>{app.subtitle}</small></span></button>)}{matches.length === 0 && <p className="empty-search">No app matches that search.</p>}</div>
    <div className="retro-launcher-footer"><span>Double purpose: portfolio and desktop</span><span>{matches.length} files</span></div>
  </motion.section></div>;
}

function CommandPalette({ items, onOpen, onClose }: { items: SearchItem[]; onOpen: (id: AppId) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => query ? searchItems(query, items).slice(0, 8) : items.slice(0, 7), [items, query]);
  useEffect(() => { input.current?.focus(); }, []);
  const keyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setSelected((value) => Math.min(results.length - 1, value + 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setSelected((value) => Math.max(0, value - 1)); }
    if (event.key === "Enter" && results[selected]?.appId) onOpen(results[selected].appId as AppId);
  };
  return <div className="palette-backdrop retro-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><motion.section className="command-palette retro-command-palette" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-modal="true" aria-label="Search AyushOS"><div className="palette-input-row"><Search size={18} /><input ref={input} value={query} onChange={(event) => { setQuery(event.target.value); setSelected(0); }} onKeyDown={keyDown} placeholder="Search apps, skills, projects, and roles" aria-label="Search apps, skills, and projects" /><kbd>ESC</kbd></div><div className="palette-results" role="listbox" aria-label="Search results">{results.map((item, index) => { const app = item.appId ? getApp(item.appId as AppId) : null; return <button key={item.id} className={`palette-result retro-palette-result ${selected === index ? "selected" : ""}`} role="option" aria-selected={selected === index} onMouseEnter={() => setSelected(index)} onClick={() => item.appId && onOpen(item.appId as AppId)}><span className="palette-result-icon">{app ? <PixelIcon name={app.id} size={27} /> : <Search size={14} />}</span><span className="palette-result-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className="palette-result-kind">{item.kind}</span></button>; })}{results.length === 0 && <p className="palette-empty">No local result. Try Projects, React, or Contact.</p>}</div><div className="palette-footer"><span>↑ ↓ navigate</span><span>Enter open</span><span>Esc close</span></div></motion.section></div>;
}

function EnvironmentMenu({ theme, onSelect, onClose }: { theme: Environment; onSelect: (theme: Environment) => void; onClose: () => void }) {
  return <div className="environment-menu" role="menu" aria-label="Desktop environments">{ENVIRONMENTS.map((environment) => <button key={environment.id} role="menuitemradio" aria-checked={environment.id === theme} onClick={() => { onSelect(environment.id); onClose(); }}><span className={`tiny-scene tiny-scene-${environment.id}`} /><span>{environment.label}</span>{environment.id === theme && <Check size={14} />}</button>)}</div>;
}

function CalendarPopover({ date, onClose }: { date: Date; onClose: () => void }) {
  const values = formatIST(date);
  return <motion.aside className="calendar-popover retro-calendar" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-label="India Standard Time calendar"><div className="calendar-heading"><span><CalendarDays size={16} />INDIA STANDARD TIME</span><button onClick={onClose} aria-label="Close calendar"><X size={13} /></button></div><strong className="calendar-clock">{values.time}</strong><span className="calendar-date">{values.day}, {values.date}</span><div className="calendar-divider" /><div className="calendar-agenda"><i />Local portfolio · no server connection</div></motion.aside>;
}

function BootIntro({ onFinish, onProjects }: { onFinish: () => void; onProjects: () => void }) {
  return <motion.div className="boot-overlay retro-boot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-labelledby="boot-title"><motion.div className="boot-panel retro-boot-panel" initial={{ scale: .94, y: 8 }} animate={{ scale: 1, y: 0 }} transition={{ duration: .35 }}><div className="boot-pixel-logo">AV</div><p className="boot-eyebrow">AYUSH OS · PERSONAL WORKSPACE</p><h2 id="boot-title">A desktop made to explore.</h2><p className="boot-copy">Projects, learning notes, and a little retro atmosphere. Everything here stays in the browser unless you open an approved link.</p><div className="boot-actions"><button className="pixel-button" onClick={onProjects}>Open Projects <span>↗</span></button><button className="pixel-button secondary-pixel" onClick={onFinish}>Enter desktop</button></div><span className="boot-note">Intro closes on its own in a moment · press Esc to skip</span></motion.div></motion.div>;
}

export function resetDesktopLayout(setLayout: (layout: AppId[]) => void) {
  setLayout(defaultAppOrder);
  safeWrite(typeof window === "undefined" ? undefined : window.localStorage, storageKey("grid-order-v2"), defaultAppOrder);
}
