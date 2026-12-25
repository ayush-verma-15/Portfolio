"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Disc3, ListMusic, Minus, Music2, Pause, Play, Plus, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";

type Track = { name: string; src: string; bpm?: number };
const builtInTracks: Track[] = [
  { name: "Sunset Loop", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/pixel-meadow.mp3`, bpm: 96 },
  { name: "Arcade Rush", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/arcade-rush.mp3`, bpm: 120 },
  { name: "Moonlit Keys", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/moonlit-keys.mp3`, bpm: 80 },
  { name: "Monsoon Chai", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/monsoon-chai.mp3`, bpm: 84 },
  { name: "Neon Drift", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/neon-drift.mp3`, bpm: 112 },
  { name: "Sunday Stroll", src: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/sunday-stroll.mp3`, bpm: 96 },
];
const asTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

type MusicPlayerState = {
  tracks: Track[];
  track: Track;
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  error: string;
  openPicker: () => void;
  togglePlayback: () => void;
  select: (track: Track, play: boolean) => void;
  previous: () => void;
  next: () => void;
  seek: (time: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
};

const MusicContext = createContext<MusicPlayerState | null>(null);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [local, setLocal] = useState<Track[]>([]);
  const [track, setTrack] = useState(builtInTracks[0]);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(.55);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState("");
  const tracks = [...builtInTracks, ...local];
  const index = tracks.indexOf(track);

  // Load after hydration so even cached metadata reaches the progress controls.
  useEffect(() => {
    const element = audio.current;
    if (element && !element.src) element.src = builtInTracks[0].src;
  }, []);
  useEffect(() => () => local.forEach(({ src }) => URL.revokeObjectURL(src)), [local]);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  function play(element: HTMLAudioElement) {
    setError("");
    if (element.error) element.load();
    void element.play().catch((reason) => {
      if (reason.name !== "AbortError") setError("Can’t play this track. Try another file.");
    });
  }

  function togglePlayback() {
    const element = audio.current;
    if (!element) return;
    if (element.paused) play(element);
    else element.pause();
  }

  function seek(time: number) {
    if (!audio.current || !duration) return;
    audio.current.currentTime = time;
    setCurrentTime(time);
  }

  function select(nextTrack: Track, start: boolean) {
    const element = audio.current;
    if (!element) return;
    if (track === nextTrack) {
      seek(0);
    } else {
      setTrack(nextTrack);
      setDuration(0);
      setCurrentTime(0);
      setError("");
      // Change the source within the click so mobile browsers allow playback.
      element.pause();
      element.src = nextTrack.src;
    }
    if (start) play(element);
  }

  function addFiles(files: FileList) {
    const selected = Array.from(files)
      .filter((file) => file.type.startsWith("audio/") || (!file.type && /\.(mp3|wav|ogg|aac|m4a|flac)$/i.test(file.name)))
      .map((file) => ({ name: file.name, src: URL.createObjectURL(file) }));
    if (!selected.length) {
      setError("Choose a supported audio file.");
      return;
    }
    setLocal(selected);
    select(selected[0], false);
  }

  const nextTrack = tracks[(index + 1) % tracks.length];
  const value: MusicPlayerState = {
    tracks, track, playing, currentTime, duration, volume, muted, error,
    openPicker: () => picker.current?.click(),
    togglePlayback, select, seek,
    previous: () => currentTime > 3 ? seek(0) : select(tracks[(index + tracks.length - 1) % tracks.length], playing),
    next: () => select(nextTrack, playing),
    setVolume: (level) => { setVolume(level); setMuted(level === 0); },
    toggleMute: () => {
      if (muted && volume === 0) setVolume(.55);
      setMuted(!muted);
    },
  };

  return <MusicContext.Provider value={value}>
    {children}
    <input ref={picker} hidden type="file" accept="audio/*" multiple aria-label="Choose local audio files" onChange={(event) => {
      if (event.currentTarget.files?.length) addFiles(event.currentTarget.files);
      event.currentTarget.value = "";
    }} />
    <audio
      ref={audio}
      className="audio-engine"
      preload="metadata"
      muted={muted}
      aria-label={track.name}
      onDurationChange={({ currentTarget }) => setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0)}
      onLoadedMetadata={({ currentTarget }) => setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0)}
      onTimeUpdate={({ currentTarget }) => setCurrentTime(currentTarget.currentTime)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => select(nextTrack, true)}
      onError={() => { setPlaying(false); setError("Can’t load this track. Try another file."); }}
    />
  </MusicContext.Provider>;
}

export function useMusicPlayer() {
  const player = useContext(MusicContext);
  if (!player) throw new Error("MusicPlayerProvider is missing");
  return player;
}

function PlaybackButtons({ large = false }: { large?: boolean }) {
  const player = useMusicPlayer();
  const label = player.playing ? "Pause" : "Play";
  return <div className={`music-controls ${large ? "music-controls-large" : ""}`}>
    <button onClick={player.previous} aria-label="Previous track" title="Previous track"><SkipBack size={large ? 18 : 15} /></button>
    <button className="music-play" onClick={player.togglePlayback} aria-label={label} title={label}>
      {player.playing ? <Pause size={large ? 17 : 14} fill="currentColor" /> : <Play size={large ? 17 : 14} fill="currentColor" />}
    </button>
    <button onClick={player.next} aria-label="Next track" title="Next track"><SkipForward size={large ? 18 : 15} /></button>
  </div>;
}

function Progress() {
  const { currentTime, duration, seek } = useMusicPlayer();
  return <div className="music-progress">
    <span>{asTime(currentTime)}</span>
    <input aria-label="Track progress" type="range" min="0" max={duration || 1} step="0.1"
      value={Math.min(currentTime, duration)} onChange={(event) => seek(Number(event.target.value))} disabled={!duration} />
    <span>{duration ? asTime(duration) : "--:--"}</span>
  </div>;
}

function Volume() {
  const { muted, toggleMute, volume, setVolume } = useMusicPlayer();
  return <div className="music-volume">
    <button onClick={toggleMute} aria-label={muted ? "Unmute music" : "Mute music"}>
      {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
    </button>
    <input aria-label="Music volume" type="range" min="0" max="1" step=".01"
      value={muted ? 0 : volume} onChange={(event) => setVolume(Number(event.target.value))} />
  </div>;
}

export function MiniMusicPlayer() {
  const [minimized, setMinimized] = useState(false);
  const player = useMusicPlayer();
  if (minimized) return <button className="music-reopen" onClick={() => setMinimized(false)} aria-label="Restore music player">
    <Music2 size={15} />{player.playing ? "Playing" : "Music"}
  </button>;

  return <aside className="retro-music-mini" aria-label="Local music player">
    <div className="music-mini-brand">
      <span className={`music-disc ${player.playing ? "disc-spinning" : ""}`}><Disc3 size={19} /></span>
      <div>
        <strong title={player.track.name}>{player.track.name}</strong>
        <small>{player.playing ? "NOW PLAYING" : builtInTracks.includes(player.track) ? "AYUSHOS MUSIC" : "LOCAL AUDIO"}</small>
      </div>
    </div>
    <PlaybackButtons />
    <div className="music-eq" aria-hidden="true">{[1, 2, 3, 4, 5].map((bar) => <i key={bar} style={{ animationDelay: `${bar * -.12}s` }} />)}</div>
    <Volume />
    <div className="music-mini-actions">
      <button className="music-mini-add" onClick={player.openPicker} aria-label="Choose local music" title="Choose local music"><Plus size={15} /></button>
      <button onClick={() => setMinimized(true)} aria-label="Minimize music player" title="Minimize"><Minus size={14} /></button>
      <button onClick={() => { if (player.playing) player.togglePlayback(); setMinimized(true); }} aria-label="Close music player" title="Pause and close"><X size={14} /></button>
    </div>
    <Progress />
    {player.error && <p className="music-error" role="alert">{player.error}</p>}
  </aside>;
}

export function MusicAppContent() {
  const player = useMusicPlayer();
  return <div className="app-page music-app-page">
    <header className="app-heading">
      <div>
        <p className="app-eyebrow">AYUSHOS AUDIO</p>
        <h2>Music Player</h2>
        <p className="app-description">Choose an AyushOS track or play your own music. Your files stay on this device.</p>
      </div>
    </header>
    <div className="music-console">
      <div className={`music-console-record ${player.playing ? "disc-spinning" : ""}`}><Disc3 size={54} /></div>
      <div className="music-console-copy">
        <span className="small-label">{player.playing ? "NOW PLAYING" : "SELECTED TRACK"}</span>
        <h3>{player.track.name}</h3>
        <p>{builtInTracks.includes(player.track) ? "AyushOS · Original instrumental" : "Local audio"}</p>
      </div>
      <Progress />
      <PlaybackButtons large />
      <Volume />
    </div>
    {player.error && <p className="music-error" role="alert">{player.error}</p>}
    <div className="music-app-options">
      <h3>Playlist</h3>
      <button className="pixel-button" onClick={player.openPicker}><ListMusic size={17} />Choose local files</button>
    </div>
    <ol className="music-track-list">
      {player.tracks.map((track) => <li key={track.src}>
        <button aria-current={player.track === track} onClick={() => player.track === track ? player.togglePlayback() : player.select(track, true)}>
          {player.track === track && player.playing ? <Pause size={14} /> : <Play size={14} />}
          <span>{track.name}</span><small>{builtInTracks.includes(track) ? "AYUSHOS" : "LOCAL"}</small>
        </button>
      </li>)}
    </ol>
  </div>;
}
