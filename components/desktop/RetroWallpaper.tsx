import type { Environment } from "@/lib/storage";

const stars = [
  [84, 108], [178, 62], [301, 135], [432, 73], [558, 122], [692, 57], [817, 103], [947, 66],
  [1084, 132], [1211, 81], [1345, 118], [1486, 62], [1532, 185], [1050, 204], [354, 217], [120, 260],
];
const particles = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 47 + 6) % 98}%`,
  top: `${(index * 31 + 14) % 88}%`,
  delay: `${(index % 7) * -1.8}s`,
  duration: `${8 + (index % 5) * 2}s`,
}));

export function RetroWallpaper({ theme }: { theme: Environment }) {
  return (
    <div className="retro-wallpaper" data-scene={theme} aria-hidden="true">
      {theme === "classic" ? <div className="classic-wallpaper" /> : (
        <>
          <svg className="scene-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="presentation">
            <defs>
              <linearGradient id="sky-fill" x1="0" x2="0" y1="0" y2="1"><stop className="sky-stop-top" offset="0" /><stop className="sky-stop-bottom" offset="1" /></linearGradient>
              <radialGradient id="sun-glow"><stop stopColor="#fff2b4" stopOpacity=".92" /><stop offset=".36" stopColor="#ffbd8f" stopOpacity=".45" /><stop offset="1" stopColor="#ff9aad" stopOpacity="0" /></radialGradient>
              <linearGradient id="hill-fill" x1="0" y1="0" x2="0" y2="1"><stop className="hill-stop-top" offset="0" /><stop className="hill-stop-bottom" offset="1" /></linearGradient>
            </defs>
            <rect className="scene-sky" width="1600" height="900" fill="url(#sky-fill)" />
            <circle className="sun-glow" cx="1110" cy="282" r="245" fill="url(#sun-glow)" />
            <g className="sun-disc"><rect x="1030" y="203" width="160" height="140" /><rect x="1014" y="237" width="16" height="72" /><rect x="1190" y="237" width="16" height="72" /><rect x="1050" y="187" width="120" height="16" /><rect x="1050" y="343" width="120" height="16" /></g>
            <g className="moon-disc"><path d="M1117 178a95 95 0 1 0 100 146 80 80 0 0 1-100-146Z" /><rect x="1247" y="202" width="8" height="8" /><rect x="1280" y="236" width="6" height="6" /></g>
            <g className="cloud-layer cloud-back">
              <g className="cloud cloud-one" fill="var(--cloud)" opacity=".72"><rect x="190" y="185" width="150" height="34" /><rect x="222" y="155" width="86" height="35" /><rect x="164" y="197" width="210" height="24" /></g>
              <g className="cloud cloud-two" fill="var(--cloud)" opacity=".64"><rect x="720" y="128" width="180" height="30" /><rect x="760" y="101" width="92" height="31" /><rect x="694" y="145" width="230" height="18" /></g>
            </g>
            <g className="cloud-layer cloud-front">
              <g className="cloud cloud-three" fill="var(--cloud-bright)" opacity=".92"><rect x="1280" y="397" width="170" height="31" /><rect x="1314" y="365" width="105" height="37" /><rect x="1260" y="411" width="212" height="18" /></g>
              <g className="cloud cloud-four" fill="var(--cloud-bright)" opacity=".8"><rect x="420" y="318" width="122" height="25" /><rect x="444" y="292" width="73" height="29" /><rect x="405" y="331" width="162" height="16" /></g>
            </g>
            <g className="star-layer">{stars.map(([x, y], index) => <rect key={`${x}-${y}`} className={`star star-${index % 4}`} x={x} y={y} width={index % 3 ? 5 : 7} height={index % 3 ? 5 : 7} />)}</g>
            <g className="mountain-back"><path d="M0 533 185 376 254 434 388 291 520 454 641 343 761 483 903 322 1058 485 1189 341 1327 453 1452 305 1600 441V650H0Z" /><path d="m132 420 53-44 53 58-28-9-25 13-25-7-20 13Z" /><path d="m348 337 40-46 50 61-31-8-17 13-22-8-16 8Z" /><path d="m864 365 39-43 53 56-32-5-20 14-20-8-17 7Z" /></g>
            <g className="mountain-front"><path d="M0 598 138 473 244 540 386 416 513 559 650 456 782 565 925 417 1083 562 1234 439 1372 559 1500 418 1600 501V704H0Z" /><path d="m351 449 35-33 33 39-18-6-15 9-15-7-14 8Z" /><path d="m889 445 36-28 29 34-18-5-13 9-17-5-10 8Z" /></g>
            <path className="hill-back" d="M0 586c161-35 283-6 423 28 154 37 297 18 447-37 158-57 334-48 468-4 97 32 176 41 262 12V900H0Z" fill="url(#hill-fill)" />
            <path className="hill-middle" d="M0 697c199-63 368-56 521-20 186 43 338 77 532 9 203-72 358-36 547 10V900H0Z" />
            <path className="hill-front" d="M0 788c176-51 343-47 506 6 161 52 341 58 511-4 207-76 385-40 583 23V900H0Z" />
            <g className="tree-line">
              <g className="pixel-tree tree-a"><rect x="130" y="560" width="12" height="74" /><rect x="106" y="535" width="61" height="20" /><rect x="116" y="515" width="43" height="23" /><rect x="123" y="498" width="30" height="20" /></g>
              <g className="pixel-tree tree-b"><rect x="1442" y="531" width="14" height="85" /><rect x="1414" y="510" width="71" height="22" /><rect x="1423" y="487" width="51" height="24" /><rect x="1432" y="468" width="34" height="21" /></g>
              <g className="pixel-tree tree-c"><rect x="1288" y="604" width="11" height="53" /><rect x="1266" y="586" width="56" height="18" /><rect x="1274" y="566" width="42" height="21" /><rect x="1281" y="550" width="28" height="18" /></g>
            </g>
            <g className="meadow-details">
              <path d="M80 825v-26m0 26 10-16m-10 10-8-15m245 60v-19m0 19 8-11m-8 3-7-12m686 34v-24m0 24 9-15m-9 8-9-17m391 28v-21m0 21 8-12m-8 5-6-12" />
              <g className="pixel-flower"><rect x="198" y="778" width="8" height="8" /><rect x="190" y="786" width="8" height="8" /><rect x="206" y="786" width="8" height="8" /><rect x="198" y="794" width="8" height="8" /><rect x="198" y="802" width="8" height="17" /></g>
              <g className="pixel-flower flower-pink"><rect x="1370" y="750" width="8" height="8" /><rect x="1362" y="758" width="8" height="8" /><rect x="1378" y="758" width="8" height="8" /><rect x="1370" y="766" width="8" height="8" /><rect x="1370" y="774" width="8" height="15" /></g>
            </g>
            <g className="bird-flock"><path d="m0 0 10-8 10 8 10-8 10 8" /><path d="m50 28 8-6 8 6 8-6 8 6" /></g>
            <g className="cyber-city">
              <path d="M0 671h78v-65h72v41h80v-96h94v89h54v-132h89v119h94v-65h72v96h70v-120h98v151H0Z" />
              {[70, 96, 122, 252, 278, 304, 392, 420, 448, 600, 626, 652, 735, 762, 790].map((x) => <g key={x} className="city-window"><rect x={x} y={622 + (x % 3) * 8} width="11" height="17" /><rect x={x} y={652 + (x % 2) * 9} width="11" height="17" /></g>)}
              <path className="city-neon-line" d="M0 701h1600" />
            </g>
          </svg>
          <div className="atmosphere-haze" />
          <div className="pixel-particles">{particles.map((particle, index) => <i key={index} style={particle} />)}</div>
        </>
      )}
      <div className="scene-scanline" />
    </div>
  );
}
