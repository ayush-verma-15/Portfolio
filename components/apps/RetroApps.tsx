"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Award, Check, Download, Eraser, ExternalLink, Github, LayoutGrid, Mic, MicOff, Move, Pause, Play, RotateCcw, Save, Search, ShieldCheck, SlidersHorizontal, Sparkles, Sun, Trash2, Undo2 } from "lucide-react";
import { ownerProfile, projects, skillGroups } from "@/data/portfolio";
import type { AppId } from "@/data/apps";
import { safeRead, safeWrite, storageKey, type Environment } from "@/lib/storage";
import { MusicAppContent } from "@/components/desktop/MusicPlayer";

type OpenApp = (appId: AppId) => void;

export function CertificationsApp() {
  const certificates = [
    { title: "Agentic AI Certified Foundations Associate", issuer: "Oracle", file: "Agentic AI Certified Foundations Associate (ORACLE).pdf" },
    { title: "AI Foundations Associate", issuer: "Oracle", file: "AI Foundations Associate.pdf" },
    { title: "What Is Generative AI", issuer: "LinkedIn Learning", file: "CertificateOfCompletion_What Is Generative AI.pdf" },
    { title: "Introduction to Gen AI Learning Path", issuer: "Coursera", file: "Coursera  Introduction to Gen AI Learning path.pdf" },
    { title: "AI Fundamentals", issuer: "Coursera", file: "Coursera AI foundamental.pdf" },
    { title: "Google AI", issuer: "Coursera", file: "Coursera GOOGLE AI.pdf" },
    { title: "Coursera AI Certificate", issuer: "Coursera", file: "Coursera KJ0CZ9ZOOWQZ.pdf" },
    { title: "Generative AI Digital Credential", issuer: "IBM", file: "IBM GEN AI (EARN A DIGITAL CREDENTIAL).pdf" },
    { title: "MongoDB CRUD", issuer: "MongoDB", file: "MongoDB CRUD.pdf" },
  ];
  return <div className="app-page credential-page"><header className="app-heading"><div><p className="app-eyebrow">CREDENTIAL FILE</p><h2>Certifications</h2><p className="app-description">Published certificates and course records available in this portfolio.</p></div><Award size={27} /></header><div className="credential-grid">{certificates.map((certificate) => <a className="credential-card" key={certificate.file} href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/certificates/${encodeURIComponent(certificate.file)}`} target="_blank" rel="noopener noreferrer"><span className="credential-icon"><Award size={21} /></span><span><strong>{certificate.title}</strong><small>{certificate.issuer}</small></span><ArrowUpRight size={15} /></a>)}</div><p className="evidence-footnote">Open a certificate to view or download the official PDF record.</p></div>;
}

export function GithubApp() {
  const linkedProjects = projects.filter((project) => project.repo);
  return <div className="app-page github-page"><header className="app-heading"><div><p className="app-eyebrow">SOURCE CONTROL</p><h2>GitHub</h2><p className="app-description">Profile and repositories linked in the supplied portfolio records.</p></div><Github size={28} /></header><a className="github-profile-card" href={ownerProfile.contact.github} target="_blank" rel="noopener noreferrer"><span className="github-avatar">AV</span><span><strong>ayush-verma-15</strong><small>Open the GitHub profile in a new tab</small></span><ExternalLink size={15} /></a><div className="github-repo-list">{linkedProjects.map((project) => <a key={project.id} href={project.repo} target="_blank" rel="noopener noreferrer"><span className="repo-folder">▰</span><span><strong>{project.name}</strong><small>{project.role}</small></span><ArrowUpRight size={15} /></a>)}</div><p className="evidence-footnote">A repository link is not a claim about individual ownership or contribution. See each case file for the evidence boundary.</p></div>;
}

type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechErrorEvent = { error: string };
type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => RecognitionLike;
type SpeechWindow = Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };

export function VoiceAssistantApp({ openApp }: { openApp: OpenApp }) {
  const [query, setQuery] = useState("");
  const [transcript, setTranscript] = useState("");
  const [answer, setAnswer] = useState("");
  const [action, setAction] = useState<AppId | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [supported, setSupported] = useState(false);
  const recognition = useRef<RecognitionLike | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    // Capability is browser-only; apply it after hydration to keep the first render stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!(speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition));
    return () => recognition.current?.stop();
  }, []);
  const ask = useCallback((value: string) => {
    const normalized = value.toLowerCase();
    setQuery(value);
    setTranscript(value);
    setError("");
    let nextAction: AppId | null = null;
    let response: string;
    if (normalized.includes("rail") || normalized.includes("train")) {
      const project = projects.find((item) => item.id === "railpulse")!;
      response = `${project.name} is built around railway lookup, route views, telemetry, and rule-based delay-risk summaries. The inspected repository uses local and synthetic fallbacks; a trained ML model is not claimed.`;
      nextAction = "projects";
    } else if (normalized.includes("news") || normalized.includes("newsly")) {
      const project = projects.find((item) => item.id === "newsly")!;
      response = `${project.name} is a collaborative React, Vite, and Express news-browsing project. Ayush's individual contribution has not been confirmed.`;
      nextAction = "projects";
    } else if (normalized.includes("project") || normalized.includes("built")) {
      response = `The portfolio lists ${projects.map((item) => item.name).join(", ")}. Open Projects to review their stack, architecture, evidence, and limitations.`;
      nextAction = "projects";
    } else if (normalized.includes("resume") || normalized.includes("cv")) {
      response = "The one-page résumé is available as a PDF. Open Resume to preview or download it.";
      nextAction = "resume";
    } else if (normalized.includes("skill") || normalized.includes("technology")) {
      response = `My tech stack includes ${skillGroups.slice(0, 3).map((group) => group.name).join(", ")}. Open Skills to explore each technology.`;
      nextAction = "skills";
    } else if (normalized.includes("contact") || normalized.includes("email")) {
      response = `You can contact Ayush at ${ownerProfile.contact.email}. AyushOS opens your email app and does not submit a contact form.`;
      nextAction = "contact";
    } else if (normalized.includes("who") || normalized.includes("ayush") || normalized.includes("about")) {
      response = `${ownerProfile.name} studies ${ownerProfile.education.degree} at ${ownerProfile.education.school}. ${ownerProfile.intro}`;
      nextAction = "home";
    } else {
      response = "I can answer about Ayush, projects, RailPulseAI, skills, résumé, or contact. This demo searches a small local knowledge base; it does not call a generative AI service.";
    }
    setAnswer(response);
    setAction(nextAction);
  }, []);

  const startListening = () => {
    if (!enabled) { setError("Enable the browser speech option first, or use the text field below."); return; }
    const Constructor = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
    if (!Constructor) { setError("This browser does not offer SpeechRecognition. Use the text field below."); return; }
    try {
      const instance = new Constructor();
      recognition.current = instance;
      instance.lang = "en-IN";
      instance.continuous = false;
      instance.interimResults = true;
      instance.onresult = (event) => {
        const text = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ").trim();
        setTranscript(text);
        if (text && event.results[event.results.length - 1]?.[0]?.transcript) setQuery(text);
      };
      instance.onerror = (event) => { setListening(false); setError(`Speech recognition stopped: ${event.error}. You can still type a question.`); };
      instance.onend = () => setListening(false);
      setError("");
      setListening(true);
      instance.start();
    } catch {
      setListening(false);
      setError("The browser could not start speech recognition. Try the text field instead.");
    }
  };

  return <div className="app-page voice-page"><header className="app-heading"><div><p className="app-eyebrow">LOCAL PORTFOLIO KNOWLEDGE</p><h2>Voice Demo</h2><p className="app-description">A keyword-based portfolio assistant. Text queries work locally; browser speech support is optional.</p></div><span className={`voice-mic ${listening ? "voice-mic-live" : ""}`}><Mic size={22} /></span></header>
    <div className="voice-status"><span className={listening ? "voice-pulse voice-pulse-live" : "voice-pulse"} /><strong>{listening ? "Listening in this browser…" : "Ready when you are"}</strong><small>{supported ? "Speech recognition is available" : "Speech recognition is unavailable in this browser"}</small></div>
    <label className="voice-consent"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /><span><strong>Allow browser speech recognition</strong><small>Microphone access begins only after you enable this and press Start. The browser controls speech processing; AyushOS does not connect to an AI service.</small></span></label>
    <div className="voice-actions"><button className="pixel-button" onClick={listening ? () => recognition.current?.stop() : startListening} disabled={!supported && !listening}>{listening ? <MicOff size={16} /> : <Mic size={16} />}{listening ? "Stop listening" : "Start listening"}</button><span>or type below</span></div>
    <form className="voice-query" onSubmit={(event) => { event.preventDefault(); if (query.trim()) ask(query.trim()); }}><label htmlFor="voice-query">Ask about Ayush</label><div><input id="voice-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘Explain RailPulseAI’" /><button className="pixel-button" type="submit"><Search size={15} />Ask</button></div></form>
    {transcript && <div className="voice-transcript"><span>TRANSCRIPT</span><p>{transcript}</p></div>}
    {answer && <div className="voice-answer"><span className="voice-answer-icon"><Sparkles size={16} /></span><div><span className="small-label">LOCAL RESPONSE</span><p>{answer}</p>{action && <button className="text-link" onClick={() => openApp(action)}>Open {action === "home" ? "About Me" : action}<ArrowUpRight size={14} /></button>}</div></div>}
    {error && <p className="inline-error" role="alert">{error}</p>}
    <p className="evidence-footnote"><ShieldCheck size={14} />Speech processing depends on your browser. The text fallback and response matching stay in this page.</p>
  </div>;
}

type Cell = { x: number; y: number };
type HighScores = { snake: number; memory: number; typing: number };
const scoreValidator = (value: unknown): value is HighScores => !!value && typeof value === "object" && ["snake", "memory", "typing"].every((key) => typeof (value as HighScores)[key as keyof HighScores] === "number");
const phrases = ["Small steps make reliable software.", "Good interfaces explain what happens next.", "Clear evidence makes a project easier to trust."];
const memoryTerms = ["SUN", "BYTE", "STAR", "CODE", "PIXEL", "MINT"];
const randomCell = (snake: Cell[]): Cell => {
  let next: Cell;
  do { next = { x: Math.floor(Math.random() * 16), y: Math.floor(Math.random() * 12) }; }
  while (snake.some((cell) => cell.x === next.x && cell.y === next.y));
  return next;
};

export function GamesApp({ onCelebrate }: { onCelebrate: () => void }) {
  const [game, setGame] = useState<"snake" | "memory" | "typing">("snake");
  const [snake, setSnake] = useState<Cell[]>([{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }]);
  const [food, setFood] = useState<Cell>({ x: 10, y: 6 });
  const [direction, setDirection] = useState<Cell>({ x: 1, y: 0 });
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [pairs, setPairs] = useState(() => shuffle(memoryTerms.flatMap((term, id) => [{ id: `${id}-a`, pair: id, term }, { id: `${id}-b`, pair: id, term }])));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [typingSeconds, setTypingSeconds] = useState(60);
  const [typingText, setTypingText] = useState("");
  const typingTextRef = useRef("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [highScores, setHighScores] = useState<HighScores>({ snake: 0, memory: 0, typing: 0 });
  const [ready, setReady] = useState(false);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load only validated browser-local records after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHighScores(safeRead(window.localStorage, storageKey("v2-high-scores"), scoreValidator, { snake: 0, memory: 0, typing: 0 }));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) safeWrite(window.localStorage, storageKey("v2-high-scores"), highScores); }, [highScores, ready]);
  const record = useCallback((key: keyof HighScores, value: number) => {
    if (value > highScores[key]) onCelebrate();
    setHighScores((current) => ({ ...current, [key]: Math.max(current[key], value) }));
  }, [highScores, onCelebrate]);

  const resetSnake = () => { setSnake([{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }]); setFood({ x: 10, y: 6 }); setDirection({ x: 1, y: 0 }); setScore(0); setGameOver(false); setRunning(true); board.current?.focus(); };
  const turn = useCallback((x: number, y: number) => { if (direction.x + x === 0 && direction.y + y === 0) return; setDirection({ x, y }); }, [direction]);
  useEffect(() => {
    if (game !== "snake" || !running) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSnake((current) => {
        const head = { x: current[0].x + direction.x, y: current[0].y + direction.y };
        const eating = head.x === food.x && head.y === food.y;
        const body = eating ? current : current.slice(0, -1);
        if (head.x < 0 || head.x >= 16 || head.y < 0 || head.y >= 12 || body.some((cell) => cell.x === head.x && cell.y === head.y)) {
          setGameOver(true); setRunning(false); record("snake", score); return current;
        }
        if (eating) { setScore((value) => value + 1); setFood(randomCell(current)); }
        return [head, ...body];
      });
    }, 145);
    return () => window.clearInterval(timer);
  }, [direction, food, game, record, running, score]);

  useEffect(() => {
    if (game !== "snake" || !running) return;
    const handle = (event: KeyboardEvent) => {
      const keys: Record<string, Cell> = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 } };
      const next = keys[event.key];
      if (next) { event.preventDefault(); turn(next.x, next.y); }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [direction, game, running, turn]);

  useEffect(() => {
    if (game !== "memory" || flipped.length !== 2) return;
    const [first, second] = flipped.map((id) => pairs.find((card) => card.id === id)!);
    if (first.pair !== second.pair) {
      const timer = window.setTimeout(() => setFlipped([]), 700);
      return () => window.clearTimeout(timer);
    }
  }, [flipped, game, pairs]);

  useEffect(() => {
    if (game !== "typing" || !running) return;
    const timer = window.setInterval(() => setTypingSeconds((value) => {
      if (value <= 1) { window.clearInterval(timer); setRunning(false); record("typing", Math.round(typingTextRef.current.trim().split(/\s+/).filter(Boolean).length)); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [game, record, running]);

  const startTyping = () => { typingTextRef.current = ""; setTypingText(""); setTypingSeconds(60); setPhraseIndex((value) => (value + 1) % phrases.length); setGameOver(false); setRunning(true); };
  const newMemory = () => { setPairs(shuffle(memoryTerms.flatMap((term, id) => [{ id: `${id}-${Date.now()}-a`, pair: id, term }, { id: `${id}-${Date.now()}-b`, pair: id, term }]))); setFlipped([]); setMatched([]); setRunning(false); setGameOver(false); };
  const openGame = (next: "snake" | "memory" | "typing") => { setGame(next); setRunning(false); setGameOver(false); };

  return <div className="app-page games-page"><header className="app-heading"><div><p className="app-eyebrow">ORIGINAL MINI-GAMES</p><h2>Arcade</h2><p className="app-description">Small games built into the desktop. Best local scores stay in this browser.</p></div><span className="game-coin">★</span></header>
    <div className="game-tabs" role="tablist" aria-label="Mini-games">{(["snake", "memory", "typing"] as const).map((item) => <button key={item} role="tab" aria-selected={game === item} onClick={() => openGame(item)}>{item === "snake" ? "Pixel Snake" : item === "memory" ? "Memory Match" : "Typing Challenge"}</button>)}</div>
    {game === "snake" && <section className="game-panel snake-panel"><div className="game-toolbar"><span>ARROWS / WASD</span><strong>Score {score} · Best {highScores.snake}</strong></div><div ref={board} className="snake-board" role="grid" aria-label="Pixel Snake game board" tabIndex={0} onKeyDown={(event) => { if (event.key === "ArrowUp") turn(0, -1); if (event.key === "ArrowDown") turn(0, 1); if (event.key === "ArrowLeft") turn(-1, 0); if (event.key === "ArrowRight") turn(1, 0); }}>
      {Array.from({ length: 192 }, (_, index) => { const x = index % 16; const y = Math.floor(index / 16); const head = snake[0].x === x && snake[0].y === y; const tail = snake.some((part, partIndex) => partIndex > 0 && part.x === x && part.y === y); const berry = food.x === x && food.y === y; return <i key={index} className={`${head ? "snake-head" : ""} ${tail ? "snake-tail" : ""} ${berry ? "snake-food" : ""}`} />; })}
      {!running && <div className="game-overlay"><strong>{gameOver ? "Game over" : "Pixel Snake"}</strong><span>{gameOver ? `Score ${score} · Try another run.` : "Collect the fruit. Avoid the edges and your tail."}</span><button className="pixel-button" onClick={resetSnake}>{gameOver ? "Play again" : "Start game"}</button></div>}
      {running && <button className="snake-pause" onClick={() => setRunning(false)} aria-label="Pause Pixel Snake"><Pause size={14} /></button>}
    </div><div className="snake-touch-controls"><button onClick={() => turn(0, -1)} aria-label="Move up">↑</button><div><button onClick={() => turn(-1, 0)} aria-label="Move left">←</button><button onClick={() => turn(0, 1)} aria-label="Move down">↓</button><button onClick={() => turn(1, 0)} aria-label="Move right">→</button></div></div></section>}
    {game === "memory" && <section className="game-panel memory-panel"><div className="game-toolbar"><span>FIND THE MATCHING PAIRS</span><strong>{matched.length} / {memoryTerms.length} · Best {highScores.memory}</strong></div><div className="memory-board">{pairs.map((card) => { const shown = flipped.includes(card.id) || matched.includes(card.pair); return <button key={card.id} className={`memory-card ${shown ? "memory-card-open" : ""} ${matched.includes(card.pair) ? "memory-card-matched" : ""}`} onClick={() => { if (shown || flipped.length >= 2) return; if (flipped.length === 1) { const first = pairs.find((item) => item.id === flipped[0]); if (first?.pair === card.pair) { const nextMatched = [...matched, card.pair]; setMatched(nextMatched); setFlipped([]); if (nextMatched.length === memoryTerms.length) record("memory", 20); return; } } setFlipped((value) => [...value, card.id]); }} disabled={shown || flipped.length >= 2}><span>{shown ? card.term : "?"}</span></button>; })}</div><button className="pixel-button" onClick={newMemory}><RotateCcw size={14} />Shuffle cards</button></section>}
    {game === "typing" && <section className="game-panel typing-panel"><div className="game-toolbar"><span>60 SECOND PRACTICE</span><strong>{typingSeconds}s · Best {highScores.typing} words</strong></div><p className="typing-phrase">{phrases[phraseIndex]}</p><textarea aria-label="Typing practice" value={typingText} onChange={(event) => { if (running) { typingTextRef.current = event.target.value; setTypingText(event.target.value); } }} placeholder="Press Start, then type the sentence…" disabled={!running} /><div className="typing-actions"><button className="pixel-button" onClick={running ? () => setRunning(false) : startTyping}>{running ? <Pause size={14} /> : <Play size={14} />}{running ? "Pause" : typingSeconds === 60 ? "Start challenge" : "Resume"}</button><button className="pixel-button secondary-pixel" onClick={startTyping}><RotateCcw size={14} />Restart</button><span>{typingText.trim().split(/\s+/).filter(Boolean).length} words</span></div>{typingSeconds === 0 && <p className="game-result" role="status">Time! You typed {typingText.trim().split(/\s+/).filter(Boolean).length} words.</p>}</section>}
    <p className="game-local-note"><ShieldCheck size={14} />High scores are stored only in this browser. No account or network connection is used.</p>
  </div>;
}

function shuffle<T>(items: T[]): T[] { return [...items].sort(() => Math.random() - .5); }

type BrushMode = "pen" | "eraser";
export function DrawingWhiteboardApp({ showToast }: { showToast: (message: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const [color, setColor] = useState("#812d50");
  const [size, setSize] = useState(5);
  const [mode, setMode] = useState<BrushMode>("pen");
  const [history, setHistory] = useState(0);
  const [redoCount, setRedoCount] = useState(0);
  const [ready, setReady] = useState(false);
  const colors = ["#812d50", "#302337", "#9784d8", "#f08a64", "#5c9c71", "#367999"];

  const restore = (data: string) => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, element.width, element.height);
    if (!data) return;
    const image = new Image();
    image.onload = () => context.drawImage(image, 0, 0, element.width, element.height);
    image.src = data;
  };
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    element.width = 1200;
    element.height = 720;
    const saved = safeRead(window.localStorage, storageKey("whiteboard-image-v2"), (value): value is string => typeof value === "string" && value.startsWith("data:image/png"), "");
    restore(saved);
    // The saved canvas loads after hydration; controls remain usable without storage.
    setReady(true);
  }, []);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * event.currentTarget.width / rect.width, y: (event.clientY - rect.top) * event.currentTarget.height / rect.height };
  };
  const begin = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const element = event.currentTarget;
    const context = element.getContext("2d");
    if (!context) return;
    element.setPointerCapture(event.pointerId);
    drawing.current = true;
    undoStack.current.push(element.toDataURL("image/png"));
    redoStack.current = [];
    setHistory(undoStack.current.length);
    setRedoCount(0);
    const { x, y } = point(event);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + .1, y + .1);
    context.lineWidth = size;
    context.lineCap = "square";
    context.lineJoin = "miter";
    context.strokeStyle = color;
    context.globalCompositeOperation = mode === "eraser" ? "destination-out" : "source-over";
    context.stroke();
  };
  const paint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.lineWidth = size;
    context.lineCap = "square";
    context.lineJoin = "miter";
    context.strokeStyle = color;
    context.globalCompositeOperation = mode === "eraser" ? "destination-out" : "source-over";
    context.stroke();
  };
  const finish = () => {
    if (!drawing.current || !canvas.current) return;
    drawing.current = false;
    const image = canvas.current.toDataURL("image/png");
    safeWrite(window.localStorage, storageKey("whiteboard-image-v2"), image);
    showToast("Drawing saved on this device");
  };
  const undo = () => {
    if (!canvas.current || undoStack.current.length === 0) return;
    redoStack.current.push(canvas.current.toDataURL("image/png"));
    restore(undoStack.current.pop() ?? "");
    setHistory(undoStack.current.length);
    setRedoCount(redoStack.current.length);
  };
  const redo = () => {
    if (!canvas.current || redoStack.current.length === 0) return;
    undoStack.current.push(canvas.current.toDataURL("image/png"));
    restore(redoStack.current.pop() ?? "");
    setHistory(undoStack.current.length);
    setRedoCount(redoStack.current.length);
  };
  const clear = () => {
    if (!canvas.current) return;
    if (!window.confirm("Clear the drawing saved on this device?")) return;
    undoStack.current.push(canvas.current.toDataURL("image/png"));
    canvas.current.getContext("2d")?.clearRect(0, 0, canvas.current.width, canvas.current.height);
    safeWrite(window.localStorage, storageKey("whiteboard-image-v2"), "");
    setHistory(undoStack.current.length);
  };
  const exportPng = () => {
    if (!canvas.current) return;
    const download = document.createElement("a");
    download.href = canvas.current.toDataURL("image/png");
    download.download = "ayushos-whiteboard.png";
    download.click();
  };

  return <div className="app-page drawing-board-page"><header className="app-heading"><div><p className="app-eyebrow">LOCAL CANVAS</p><h2>Whiteboard</h2><p className="app-description">Draw, erase, undo, and export. The canvas stays on this device.</p></div><div className="drawing-actions"><button className="pixel-button" onClick={undo} disabled={!history}><Undo2 size={15} />Undo</button><button className="pixel-button" onClick={redo} disabled={!redoCount}><RotateCcw size={15} />Redo</button><button className="pixel-button" onClick={clear}><Trash2 size={15} />Clear</button><button className="pixel-button" onClick={exportPng}><Download size={15} />PNG</button></div></header>
    <div className="drawing-toolbar"><div className="drawing-colors" role="group" aria-label="Brush color">{colors.map((value) => <button key={value} className={color === value ? "drawing-color-selected" : ""} style={{ backgroundColor: value }} aria-label={`Brush color ${value}`} aria-pressed={color === value} onClick={() => { setColor(value); setMode("pen"); }} />)}</div><label className="brush-size">Brush <input aria-label="Brush size" type="range" min="2" max="24" value={size} onChange={(event) => setSize(Number(event.target.value))} /><span>{size}px</span></label><button className={`pixel-button ${mode === "eraser" ? "tool-selected" : ""}`} onClick={() => setMode(mode === "pen" ? "eraser" : "pen")} aria-pressed={mode === "eraser"}><Eraser size={15} />{mode === "eraser" ? "Eraser on" : "Eraser"}</button><span className="drawing-save-state"><Save size={14} />{ready ? "Saved locally" : "Preparing canvas"}</span></div>
    <div className="drawing-canvas-wrap"><canvas ref={canvas} aria-label="Freehand drawing canvas" className="drawing-canvas" onPointerDown={begin} onPointerMove={paint} onPointerUp={finish} onPointerCancel={finish} /></div>
    <p className="evidence-footnote"><ShieldCheck size={14} />Canvas data is stored in browser localStorage. It is not sent to a server.</p>
  </div>;
}

export function MusicWindowApp() { return <MusicAppContent />; }

const environments: { id: Environment; label: string; description: string; colors: string[] }[] = [
  { id: "sunset", label: "Sunset", description: "Warm hills and a pixel sun · default", colors: ["#f2a7a4", "#f4c27f", "#799061"] },
  { id: "day", label: "Day", description: "Open blue sky and green country", colors: ["#80c9e8", "#fff3c2", "#62a777"] },
  { id: "night", label: "Night", description: "Moonlight, stars, and fireflies", colors: ["#172b54", "#b7a5e7", "#3f695f"] },
  { id: "cyber", label: "Cyber Night", description: "Pixel city and quiet neon", colors: ["#26174d", "#ed75ca", "#59e0d0"] },
  { id: "classic", label: "Classic", description: "Keep the original AyushOS aurora", colors: ["#183b74", "#7563aa", "#75b3d4"] },
];

export function RetroSettingsApp({ theme, setTheme, lowMotion, setLowMotion, resetLayout, companionVisible, setCompanionVisible, resetCompanion, showToast }: {
  theme: Environment;
  setTheme: (theme: Environment) => void;
  lowMotion: boolean;
  setLowMotion: (value: boolean) => void;
  resetLayout: () => void;
  companionVisible: boolean;
  setCompanionVisible: (value: boolean) => void;
  resetCompanion: () => void;
  showToast: (message: string) => void;
}) {
  const toggleMotion = () => { setLowMotion(!lowMotion); showToast(lowMotion ? "Full atmosphere restored" : "Low-animation mode enabled"); };
  return <div className="app-page retro-settings-page"><header className="app-heading"><div><p className="app-eyebrow">DESKTOP CONTROL PANEL</p><h2>Settings</h2><p className="app-description">Choose a scene, tune motion, and arrange your desktop.</p></div></header>
    <section className="retro-settings-section"><div className="retro-settings-heading"><span className="settings-pixel"><Sun size={16} /></span><div><h3>Environment</h3><p>Five illustrated scenes · saved on this device</p></div></div><div className="environment-grid">{environments.map((environment) => <button key={environment.id} className={`environment-card ${theme === environment.id ? "environment-selected" : ""}`} onClick={() => setTheme(environment.id)} aria-pressed={theme === environment.id}><span className="environment-preview" style={{ background: `linear-gradient(155deg, ${environment.colors[0]}, ${environment.colors[1]} 58%, ${environment.colors[2]} 59%)` }}><i /><i /><i /></span><span><strong>{environment.label}</strong><small>{environment.description}</small></span>{theme === environment.id && <Check size={15} />}</button>)}</div></section>
    <section className="retro-settings-section"><div className="retro-settings-heading"><span className="settings-pixel"><SlidersHorizontal size={16} /></span><div><h3>Comfort and motion</h3><p>Animation remains decorative and never carries essential information.</p></div></div><button className="retro-setting-row" role="switch" aria-checked={lowMotion} onClick={toggleMotion}><span><strong>Low-animation mode</strong><small>Reduce scenery movement and UI transitions</small></span><span className={`pixel-switch ${lowMotion ? "switch-on" : ""}`}><i /></span></button><button className="retro-setting-row" role="switch" aria-checked={companionVisible} onClick={() => setCompanionVisible(!companionVisible)}><span><strong>Developer companion</strong><small>Show or hide the pixel character</small></span><span className={`pixel-switch ${companionVisible ? "switch-on" : ""}`}><i /></span></button><button className="pixel-button secondary-pixel" onClick={resetCompanion}><Move size={15} />Reset companion position</button></section>
    <section className="retro-settings-section"><div className="retro-settings-heading"><span className="settings-pixel"><LayoutGrid size={16} /></span><div><h3>Desktop layout</h3><p>Restore the original icon order after rearranging the grid.</p></div></div><button className="pixel-button secondary-pixel" onClick={resetLayout}><RotateCcw size={15} />Reset icon layout</button><p className="evidence-footnote"><ShieldCheck size={14} />Preferences use localStorage. No account, analytics, or external AI service is connected.</p></section>
  </div>;
}
