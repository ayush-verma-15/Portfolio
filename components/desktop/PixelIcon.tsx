import type { AppId } from "@/data/apps";

const tiles: Record<AppId, string> = {
  projects: "#f3bd68", skills: "#9ad8b4", resume: "#f4d88c", certifications: "#f3c65c",
  journey: "#e69c82", home: "#e6a4b4", voice: "#d6b2e0", games: "#88c4d8",
  notes: "#f5d778", whiteboard: "#a8d8bd", browser: "#9fc7e8", contact: "#e8a5a2",
  finder: "#d8a875", github: "#9f9ec9", music: "#d9958c", search: "#a8cce2",
  "how-it-works": "#aeb9dc", settings: "#b8c991",
  learn: "#bfd5a2",
};

export function PixelIcon({ name, size = 58, className }: { name: AppId; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" role="presentation" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="4" y="5" width="42" height="41" fill="#32243a" />
      <rect x="2" y="3" width="42" height="41" fill={tiles[name]} stroke="#302337" strokeWidth="2" />
      <rect x="5" y="6" width="35" height="3" fill="#fff4d9" opacity=".52" />
      <PixelArt name={name} />
    </svg>
  );
}

function PixelArt({ name }: { name: AppId }) {
  switch (name) {
    case "projects": return <g stroke="#302337" strokeWidth="2"><path fill="#fff0bd" d="M8 18h14l4 4h12v15H8z" /><path fill="#efa954" d="M6 21h31v17H6z" /><rect fill="#fff8e5" x="13" y="13" width="14" height="15" /><path fill="#d5964b" d="M15 16h9v2h-9zm0 4h8v2h-8z" /></g>;
    case "skills": return <g stroke="#302337" strokeWidth="2"><rect x="7" y="11" width="32" height="24" fill="#45374f" /><rect x="10" y="14" width="26" height="17" fill="#253b42" /><path d="m17 20-4 4 4 4m8-8 4 4-4 4m6-2h4" fill="none" stroke="#a9e0a2" strokeWidth="3" /><path fill="#7a5260" d="M18 36h11v4H18zM14 40h20v2H14z" /></g>;
    case "resume": return <g stroke="#302337" strokeWidth="2"><path fill="#fff8df" d="M12 9h19l7 7v25H12z" /><path fill="#efc978" d="M31 9v8h7" /><rect x="16" y="20" width="8" height="8" fill="#b77a68" /><path fill="#7c5260" d="M16 30h8v2h-8z" /><path fill="#7b6262" d="M27 21h7v2h-7zm0 5h7v2h-7zm-11 10h18v2H16z" /></g>;
    case "certifications": return <g stroke="#302337" strokeWidth="2"><path fill="#d89c45" d="M15 11h18v13a9 9 0 0 1-18 0z" /><path fill="#ffe08b" d="M19 15h10v3H19zm-7 0h3v8h-3zm21 0h3v8h-3z" /><path fill="#bc684f" d="M22 31h5v7h-5zM17 38h15v3H17z" /><path fill="#fff0a6" d="m24 18 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" /></g>;
    case "journey": return <g stroke="#302337" strokeWidth="2"><path fill="#e6b579" d="M10 10h27v28H10z" /><path fill="#f6e2aa" d="m13 14 9-3 10 4 2 17-10 5-10-3z" /><path d="m14 17 8 3 1 7 9-4m-16 9 6-5" fill="none" stroke="#729877" strokeWidth="2" /><path fill="#cf6e58" d="m28 15 2 8-5 6-2-6z" /><rect x="26" y="12" width="5" height="5" fill="#fff3bb" /></g>;
    case "home": return <g stroke="#302337" strokeWidth="2"><rect x="8" y="11" width="31" height="25" fill="#f7e7c7" /><rect x="11" y="14" width="10" height="12" fill="#8f5c55" /><path fill="#32243a" d="M12 17h8v3h-8zm3 10h13v3H15z" /><path fill="#6c8b64" d="M13 24h7v2h-7z" /><path fill="#fff1d0" d="M24 15h11v2H24zm0 5h11v2H24zm0 5h8v2h-8z" /></g>;
    case "voice": return <g stroke="#302337" strokeWidth="2"><rect x="20" y="10" width="9" height="19" fill="#765276" /><rect x="17" y="15" width="3" height="10" fill="#f3d6e1" /><rect x="29" y="15" width="3" height="10" fill="#f3d6e1" /><path d="M15 23v3a10 10 0 0 0 20 0v-3M25 36v5m-7 0h14" fill="none" stroke="#302337" strokeWidth="3" /><path d="M9 18v8m30-8v8" stroke="#fff4dd" strokeWidth="2" /></g>;
    case "games": return <g stroke="#302337" strokeWidth="2"><path fill="#8b5c7c" d="M12 19h24l5 13-5 5-7-6h-10l-7 6-5-5z" /><path fill="#fff1d0" d="M15 24h8v3h-8zm3-3h3v9h-3z" /><rect x="29" y="23" width="4" height="4" fill="#f5d67c" /><rect x="34" y="28" width="4" height="4" fill="#a7dfb5" /><rect x="26" y="28" width="4" height="4" fill="#e88d83" /></g>;
    case "notes": return <g stroke="#302337" strokeWidth="2"><path fill="#f4d576" d="M12 9h23v30H12z" /><path fill="#fff0af" d="M17 9v30h-5V9z" /><path fill="#c48d46" d="M20 15h11v2H20zm0 5h11v2H20zm0 5h11v2H20zm0 5h8v2h-8z" /><rect x="14" y="14" width="2" height="2" fill="#9b6248" /><rect x="14" y="22" width="2" height="2" fill="#9b6248" /><rect x="14" y="30" width="2" height="2" fill="#9b6248" /></g>;
    case "whiteboard": return <g stroke="#302337" strokeWidth="2"><rect x="8" y="10" width="31" height="23" fill="#fff3ce" /><path d="m13 26 6-8 5 6 5-9 5 11" fill="none" stroke="#9a5260" strokeWidth="3" /><path fill="#805442" d="M21 34h5v6h-5zM15 40h18v2H15z" /><rect x="28" y="12" width="6" height="3" fill="#7b9b67" /></g>;
    case "browser": return <g stroke="#302337" strokeWidth="2"><rect x="7" y="10" width="34" height="27" fill="#fff1d6" /><rect x="7" y="10" width="34" height="6" fill="#b87568" /><rect x="11" y="12" width="3" height="2" fill="#fff2d2" /><circle cx="25" cy="26" r="8" fill="#d0e6dc" /><path d="M17 26h16M25 18c5 6 5 10 0 16m0-16c-5 6-5 10 0 16" fill="none" stroke="#597c7b" strokeWidth="1.5" /></g>;
    case "contact": return <g stroke="#302337" strokeWidth="2"><rect x="8" y="14" width="32" height="22" fill="#fff1d6" /><path d="m9 16 15 12 15-12M10 34l11-9m16 9-11-9" fill="none" stroke="#a75c62" strokeWidth="3" /><rect x="12" y="18" width="4" height="3" fill="#dba665" /></g>;
    case "finder": return <g stroke="#302337" strokeWidth="2"><rect x="9" y="10" width="30" height="30" fill="#ca9665" /><rect x="11" y="12" width="26" height="6" fill="#f3d28c" /><rect x="13" y="21" width="22" height="7" fill="#e5b775" /><rect x="13" y="31" width="22" height="6" fill="#b77956" /><rect x="20" y="23" width="8" height="3" fill="#fff1d0" /><rect x="20" y="33" width="8" height="2" fill="#fff1d0" /></g>;
    case "github": return <g stroke="#302337" strokeWidth="2"><rect x="8" y="10" width="32" height="28" fill="#39334e" /><rect x="11" y="13" width="26" height="19" fill="#25332f" /><path d="m16 18-4 4 4 4m8-8 4 4-4 4m2 3 5-14" fill="none" stroke="#a7dd9f" strokeWidth="2.5" /><rect x="16" y="34" width="17" height="3" fill="#9c7456" /></g>;
    case "music": return <g stroke="#302337" strokeWidth="2"><rect x="7" y="12" width="34" height="25" fill="#d58379" /><rect x="11" y="17" width="26" height="15" fill="#f4dfb4" /><circle cx="18" cy="25" r="5" fill="#745064" /><circle cx="30" cy="25" r="5" fill="#745064" /><circle cx="18" cy="25" r="2" fill="#f5d778" /><circle cx="30" cy="25" r="2" fill="#f5d778" /><rect x="21" y="22" width="6" height="6" fill="#e59e83" /><rect x="14" y="34" width="5" height="2" fill="#fff1d2" /></g>;
    case "learn": return <g stroke="#302337" strokeWidth="2"><path fill="#8c604d" d="M9 12h13q4 0 4 4v24q-2-4-5-4H9z" /><path fill="#f4e2b1" d="M12 15h9q3 0 3 3v17q-2-2-5-2h-7z" /><path fill="#d98f82" d="M25 16q1-4 5-4h9v24h-9q-3 0-5 4z" /><path fill="#fff0c5" d="M28 15h8v18h-7q-2 0-4 2V18q0-3 3-3z" /><path d="M14 20h7m-7 4h7m10-4h5m-5 4h5" stroke="#9d735d" strokeWidth="2" /></g>;
    case "search": return <g stroke="#302337" strokeWidth="3"><circle cx="21" cy="21" r="10" fill="#fff3d6" /><circle cx="21" cy="21" r="5" fill="#d9eef0" stroke="#7f9fa4" strokeWidth="2" /><path d="m28 29 10 10" stroke="#7d5363" strokeWidth="5" /><rect x="13" y="13" width="4" height="2" fill="#fff" stroke="none" /></g>;
    case "how-it-works": return <g stroke="#302337" strokeWidth="2"><rect x="8" y="10" width="13" height="10" fill="#f5dfac" /><rect x="27" y="10" width="13" height="10" fill="#e9a49b" /><rect x="18" y="29" width="13" height="10" fill="#a9d8b4" /><path d="M21 15h6m-16 5v6h13v3m13-14v6H24v3" fill="none" stroke="#302337" strokeWidth="2" /><path d="m25 26 3 3-3 3" fill="none" stroke="#302337" strokeWidth="2" /></g>;
    case "settings": return <g stroke="#302337" strokeWidth="2"><path fill="#8b986a" d="M19 9h9l2 5 5-1 5 8-4 4 1 6-8 6-5-3-6 2-5-8 2-5-3-5 6-8z" /><circle cx="24" cy="24" r="8" fill="#f2d98f" /><circle cx="24" cy="24" r="3" fill="#846253" /><rect x="22" y="6" width="4" height="5" fill="#8b986a" /><rect x="37" y="20" width="5" height="4" fill="#8b986a" /></g>;
  }
}
