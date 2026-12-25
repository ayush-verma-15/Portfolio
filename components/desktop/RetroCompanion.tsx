import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

export type CompanionMood = "idle" | "wave" | "point" | "thinking" | "happy" | "celebrate" | "typing" | "sleeping" | "dragging";
export type CompanionPoint = { x: number; y: number };

type Props = {
  visible: boolean;
  ready: boolean;
  mood: CompanionMood;
  beatMs?: number;
  lowMotion: boolean;
  message: string;
  position: CompanionPoint;
  onHide: () => void;
  onShow: () => void;
  onMove: (position: CompanionPoint) => void;
  onReset: () => void;
  onInteract: () => void;
  onDismissMessage: () => void;
};

export function RetroCompanion(props: Props) {
  const drag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const didDrag = useRef(false);
  const [dragging, setDragging] = useState(false);
  const reduceMotion = useReducedMotion() || props.lowMotion;
  const mood = dragging ? "dragging" : props.mood;
  const dancing = Boolean(props.beatMs) && !dragging && !reduceMotion;
  if (!props.ready) return null;
  if (!props.visible) return <button className="companion-show" onClick={props.onShow}>Show companion</button>;

  const start = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: props.position.x, originY: props.position.y };
    didDrag.current = false;
  };
  return (
    <motion.aside
      className={`pixel-companion mood-${mood}${dancing ? " is-dancing" : ""}`}
      style={{ left: props.position.x, top: props.position.y, "--beat": props.beatMs ? `${props.beatMs}ms` : undefined } as CSSProperties}
      aria-label="AyushOS developer companion"
      initial={reduceMotion ? false : { opacity: 0, y: 12, scale: .85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 18, stiffness: 180 }}
    >
      {props.message && <div className="companion-bubble" role="status">
        <span>{props.message}</span>
        <button aria-label="Dismiss character message" onClick={props.onDismissMessage}><X size={12} /></button>
      </div>}
      <button className="companion-hide" aria-label="Hide companion" title="Hide companion" onClick={props.onHide}><X size={13} /></button>
      <button
        className="companion-sprite-button"
        aria-label="Move and greet the developer companion"
        title="Drag to move · click to greet"
        onPointerDown={start}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.pointerId !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const dx = event.clientX - start.startX;
          const dy = event.clientY - start.startY;
          if (!didDrag.current && Math.abs(dx) + Math.abs(dy) > 3) {
            didDrag.current = true;
            setDragging(true);
          }
          if (didDrag.current) props.onMove({ x: start.originX + dx, y: start.originY + dy });
        }}
        onLostPointerCapture={() => { drag.current = null; setDragging(false); }}
        onClick={(event) => { if (!event.detail || !didDrag.current) props.onInteract(); }}
      >
        <svg className="companion-sprite" viewBox="0 0 72 96" shapeRendering="crispEdges" aria-hidden="true">
          <g className="companion-shadow"><rect x="12" y="88" width="49" height="5" /></g>
          <g className="companion-body">
            <g className="companion-legs">
              <rect x="24" y="61" width="10" height="21" />
              <rect x="40" y="61" width="10" height="21" />
              <g className="companion-shoe">
                <rect x="20" y="80" width="17" height="8" />
                <rect x="18" y="86" width="20" height="5" />
              </g>
              <g className="companion-shoe companion-tap">
                <rect x="38" y="80" width="18" height="8" />
                <rect x="36" y="86" width="22" height="5" />
              </g>
            </g>
            <g className="companion-torso">
              <path className="hoodie-body" d="M18 36h35l8 29-10 5H22l-11-5z" />
              <path className="hoodie-pocket" d="M22 56h27v10H22z" />
              <path className="hoodie-string" d="M31 41v11m11-11v11" />
              <g className="companion-arm companion-arm-left">
                <rect x="11" y="41" width="11" height="22" />
                <rect x="8" y="59" width="12" height="10" />
              </g>
              {mood === "wave" ? (
                <g className="companion-wave">
                  <path d="M51 41h9l7 7v10H57l-6-6z" />
                  <g className="companion-forearm">
                    <path d="M60 54V37h10v17h-2v3h-6v-3z" />
                    <path className="companion-palm" d="M60 37v-4h-2v-6h3v-5h8v2h3v10h-2v3z" />
                    <path className="wave-lines" d="M76 22v4h2v6m2-15v3h2v5" />
                  </g>
                </g>
              ) : (
                <g className="companion-arm companion-arm-right">
                  <rect x="51" y="41" width="11" height="22" />
                  <rect x="55" y="59" width="12" height="10" />
                </g>
              )}
              <g className="companion-head">
                <rect className="hair" x="20" y="10" width="32" height="12" />
                <rect className="hair" x="16" y="17" width="40" height="17" />
                <rect className="hair-highlight" x="23" y="13" width="16" height="5" />
                <rect className="face" x="22" y="23" width="28" height="21" />
                <rect className="ear" x="18" y="29" width="5" height="9" /><rect className="ear" x="49" y="29" width="5" height="9" />
                <rect className="eyebrow" x="27" y="28" width="7" height="2" /><rect className="eyebrow" x="39" y="28" width="7" height="2" />
                <g className="eyes-open"><rect x="29" y="32" width="4" height="4" /><rect x="40" y="32" width="4" height="4" /></g>
                <g className="eyes-blink"><rect x="28" y="34" width="6" height="2" /><rect x="39" y="34" width="6" height="2" /></g>
                <rect className="nose" x="36" y="35" width="3" height="3" />
                <path className="smile" d="M32 40h10v2h-2v2h-6v-2h-2z" />
                <g className="headphones"><rect x="13" y="21" width="5" height="17" /><rect x="54" y="21" width="5" height="17" /><path d="M17 23V18a19 19 0 0 1 38 0v5" /></g>
              </g>
            </g>
          </g>
          {dancing && (
            <g className="companion-notes">
              <path className="music-note note-left" d="M3 32v-9h3v2h3v3H5v8H0v-4z" />
              <path className="music-note note-right" d="M66 29v-8h8v10h-4v-3h2v-4h-4v8h-5v-3z" />
            </g>
          )}
        </svg>
        {mood === "typing" && <span className="companion-laptop" aria-hidden="true"><i /></span>}
        {mood === "sleeping" && <span className="companion-zzz" aria-hidden="true">Z z z</span>}
        {mood === "celebrate" && <span className="companion-sparkle" aria-hidden="true">✦ ✦</span>}
      </button>
      <span className="companion-nameplate">AYUSH.EXE</span>
      <button className="companion-reset" onClick={props.onReset}>Reset position</button>
    </motion.aside>
  );
}
