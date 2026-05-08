/* ─────────────────────────────────────────────────────────────────
   HeartBackground
   • Full-viewport vascular network: veins radiate outward from the
     heart in all 8 directions and slowly pulse (3 s travel time)
   • 3-D anatomical heart using SVG diffuse/specular lighting filters
   • Light frosted-glass overlay keeps page content readable
   ───────────────────────────────────────────────────────────────── */

const VEIN_COLOR = '#c83050';

/*
  Each entry: [ svgPath, strokeWidthMultiplier, animationDelay(s) ]
  Viewport is 100 × 56 units, heart center at (50, 28).
  preserveAspectRatio="none" stretches to fill any screen.
*/
const VEINS = [
  // ── MAIN TRUNKS  (from heart to screen edges) ──────────────────
  ['M 50 28 C 49 20 48 12 47 4 C 47 2 46 0 46 0',             1.00, 0.08],  // UP
  ['M 50 28 C 51 36 52 44 52 52 C 52 54 52 56 52 56',         1.00, 0.10],  // DOWN
  ['M 50 28 C 40 28 30 27.5 20 27 C 10 26.5 0 26 0 26',      0.90, 0.12],  // LEFT
  ['M 50 28 C 60 28 70 28.5 80 29 C 90 29.5 100 30 100 30',  0.90, 0.12],  // RIGHT
  ['M 50 28 C 42 22 28 14 16 8 C 8 4 0 0 0 0',               0.75, 0.15],  // UP-LEFT
  ['M 50 28 C 60 22 74 14 84 8 C 92 4 100 0 100 0',          0.75, 0.15],  // UP-RIGHT
  ['M 50 28 C 42 34 28 42 16 48 C 8 52 0 56 0 56',           0.75, 0.16],  // DOWN-LEFT
  ['M 50 28 C 60 34 74 42 84 48 C 92 52 100 56 100 56',      0.75, 0.16],  // DOWN-RIGHT

  // ── SECONDARY BRANCHES  (split off main trunks) ────────────────
  ['M 48 12 C 36 8 18 4 4 2 C 2 1 0 0 0 0',                 0.55, 0.22],  // UP → top-left
  ['M 48 12 C 60 8 78 4 92 2 C 96 1 100 0 100 0',           0.55, 0.22],  // UP → top-right
  ['M 51.5 44 C 38 47 22 50 8 52 C 4 53 0 54 0 54',         0.50, 0.28],  // DOWN → btm-left
  ['M 51.5 44 C 65 47 80 50 94 52 C 97 53 100 54 100 54',   0.50, 0.28],  // DOWN → btm-right
  ['M 20 27 C 14 21 6 15 0 11',                              0.45, 0.24],  // LEFT → up-left
  ['M 20 27 C 14 33 6 39 0 43',                              0.45, 0.24],  // LEFT → down-left
  ['M 80 29 C 86 23 94 17 100 13',                           0.45, 0.24],  // RIGHT → up-right
  ['M 80 29 C 86 35 94 41 100 45',                           0.45, 0.24],  // RIGHT → down-right
  ['M 32 17 C 22 14 10 10 0 8',                              0.40, 0.30],  // UP-LEFT branch
  ['M 32 17 C 26 22 16 27 0 30',                             0.40, 0.30],  // UP-LEFT branch 2
  ['M 70 17 C 80 14 90 10 100 8',                            0.40, 0.30],  // UP-RIGHT branch
  ['M 70 17 C 76 22 84 27 100 30',                           0.40, 0.30],  // UP-RIGHT branch 2
  ['M 32 40 C 22 43 10 48 0 50',                             0.40, 0.32],  // DOWN-LEFT branch
  ['M 32 40 C 24 44 14 48 0 52',                             0.40, 0.32],  // DOWN-LEFT branch 2
  ['M 70 40 C 80 43 90 48 100 50',                           0.40, 0.32],  // DOWN-RIGHT branch
  ['M 70 40 C 78 44 88 48 100 52',                           0.40, 0.32],  // DOWN-RIGHT branch 2

  // ── TERTIARY MICRO-VEINS  (thin, far-reaching) ─────────────────
  ['M 35 27 C 28 19 18 13 0 7',                              0.30, 0.38],
  ['M 35 29 C 28 37 18 43 0 49',                             0.30, 0.38],
  ['M 65 27 C 72 19 84 13 100 7',                            0.30, 0.38],
  ['M 65 29 C 72 37 84 43 100 49',                           0.30, 0.38],
  ['M 24 8  C 14 5 6 2 0 1',                                 0.28, 0.42],
  ['M 74 8  C 84 5 94 2 100 1',                              0.28, 0.42],
  ['M 24 50 C 14 52 6 54 0 56',                              0.28, 0.42],
  ['M 74 50 C 84 52 94 54 100 56',                           0.28, 0.42],
  ['M 8 18  C 4 14 0 10 0 10',                               0.25, 0.44],
  ['M 8 38  C 4 42 0 46 0 46',                               0.25, 0.44],
  ['M 92 18 C 96 14 100 10 100 10',                          0.25, 0.44],
  ['M 92 38 C 96 42 100 46 100 46',                          0.25, 0.44],
];

function VeinPath({ d, wm, delay }) {
  return (
    <g>
      {/* Static base vessel — always faintly visible */}
      <path
        d={d} stroke={VEIN_COLOR} strokeWidth={wm * 0.85}
        fill="none" strokeLinecap="round" opacity="0.18"
        className="vein-base"
        style={{ animationDelay: `${delay * 1.5}s` }}
      />
      {/* Traveling pulse — moves from heart outward */}
      <path
        d={d} stroke={VEIN_COLOR} strokeWidth={wm * 1.5}
        fill="none" strokeLinecap="round"
        pathLength="100" strokeDasharray="11 89"
        className="vein-pulse"
        style={{ animationDelay: `${delay}s` }}
      />
    </g>
  );
}

export default function HeartBackground() {
  return (
    <>
      <style>{`
        /* ── Heartbeat (lub-DUB at 70 bpm) ─────────────────────── */
        @keyframes hb-beat {
          0%   { transform:translate(-50%,-50%) scale(1);
                 filter:drop-shadow(0 12px 35px rgba(185,25,50,0.22))
                        drop-shadow(0 4px 12px rgba(185,25,50,0.14)); }
          8%   { transform:translate(-50%,-50%) scale(1.13);
                 filter:drop-shadow(0 18px 55px rgba(225,35,65,0.58))
                        drop-shadow(0 6px 20px rgba(225,35,65,0.34)); }
          18%  { transform:translate(-50%,-50%) scale(1.04);
                 filter:drop-shadow(0 12px 38px rgba(185,25,50,0.28))
                        drop-shadow(0 4px 14px rgba(185,25,50,0.18)); }
          28%  { transform:translate(-50%,-50%) scale(1.09);
                 filter:drop-shadow(0 15px 48px rgba(212,28,58,0.50))
                        drop-shadow(0 5px 17px rgba(212,28,58,0.28)); }
          40%  { transform:translate(-50%,-50%) scale(1);
                 filter:drop-shadow(0 12px 35px rgba(185,25,50,0.22))
                        drop-shadow(0 4px 12px rgba(185,25,50,0.14)); }
          100% { transform:translate(-50%,-50%) scale(1);
                 filter:drop-shadow(0 12px 35px rgba(185,25,50,0.22))
                        drop-shadow(0 4px 12px rgba(185,25,50,0.14)); }
        }

        /* ── Ambient glow pulse ─────────────────────────────────── */
        @keyframes hb-glow {
          0%,100% { opacity:0.10; transform:translate(-50%,-50%) scale(1);    }
          8%      { opacity:0.30; transform:translate(-50%,-50%) scale(1.22); }
          28%     { opacity:0.22; transform:translate(-50%,-50%) scale(1.15); }
          40%     { opacity:0.10; transform:translate(-50%,-50%) scale(1);    }
        }

        /* ── Vein base: slow breathe ────────────────────────────── */
        @keyframes vein-breathe {
          0%,100% { opacity:0.14; }
          50%     { opacity:0.28; }
        }

        /* ── Vein pulse: travels from heart → tip over 3 s ──────── */
        @keyframes vein-travel {
          0%   { stroke-dashoffset:100; opacity:0;    }
          6%   { opacity:0.55; }
          68%  { opacity:0.40; }
          82%  { opacity:0;    }
          100% { stroke-dashoffset:0; opacity:0; }
        }

        .vein-base  { animation: vein-breathe 4s ease-in-out infinite; }
        .vein-pulse { opacity:0; animation: vein-travel 3s ease-in-out infinite; }

        /* ── Layout classes ─────────────────────────────────────── */
        .hbg {
          position:fixed; inset:0; z-index:0;
          pointer-events:none; overflow:hidden;
          background: linear-gradient(150deg,
            #f5f8ff 0%, #f8faff 35%,
            #f4f8ff 70%, #eef4ff 100%);
        }
        .hbg-glow {
          position:absolute; top:50%; left:50%;
          width:min(88vw,96vh); height:min(88vw,96vh);
          border-radius:50%;
          background:radial-gradient(ellipse,
            rgba(215,32,65,0.22) 0%,
            rgba(175,16,42,0.10) 42%,
            transparent 70%);
          animation:hb-glow 0.857s cubic-bezier(0.25,0.8,0.75,0.2) infinite;
        }
        .hbg-veins {
          position:absolute; inset:0;
          width:100%; height:100%;
        }
        .hbg-heart {
          position:absolute; top:50%; left:50%;
          width:min(60vw,76vh); height:min(60vw,76vh);
          animation:hb-beat 0.857s cubic-bezier(0.25,0.8,0.75,0.2) infinite;
        }
        .hbg-overlay {
          position:absolute; inset:0;
          background:rgba(248,252,255,0.26);
          backdrop-filter:blur(14px);
          -webkit-backdrop-filter:blur(14px);
        }
      `}</style>

      <div className="hbg">
        <div className="hbg-glow" />

        {/* Vein network — full viewport, all directions */}
        <svg
          className="hbg-veins"
          viewBox="0 0 100 56"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {VEINS.map(([d, wm, delay], i) => (
            <VeinPath key={i} d={d} wm={wm} delay={delay} />
          ))}
        </svg>

        {/* 3-D anatomical heart */}
        <div className="hbg-heart">
          <RealisticHeart3D />
        </div>

        {/* Frosted-glass overlay */}
        <div className="hbg-overlay" />
      </div>
    </>
  );
}

/* ─── 3-D heart using SVG feDiffuseLighting + feSpecularLighting ─── */
function RealisticHeart3D() {
  const body =
    'M 200 148 C 168 134,132 152,127 186 C 122 220,123 258,127 292 ' +
    'C 131 326,141 360,155 390 C 169 420,200 448,252 494 ' +
    'C 304 448,335 420,349 390 C 363 360,373 326,377 292 ' +
    'C 381 258,381 220,377 186 C 372 152,338 134,306 148 Z';

  const ra =
    'M 298 155 C 324 142,362 148,382 172 C 400 196,398 230,386 256 ' +
    'C 374 280,350 293,324 293 C 298 293,278 276,270 254 ' +
    'C 262 232,264 198,276 175 C 280 164,289 157,298 155 Z';

  return (
    <svg viewBox="0 0 500 555" xmlns="http://www.w3.org/2000/svg"
      style={{ width:'100%', height:'100%', overflow:'visible' }}>
      <defs>
        <radialGradient id="hg-body" cx="30%" cy="24%" r="72%">
          <stop offset="0%"   stopColor="#ffb8c6" stopOpacity="0.93"/>
          <stop offset="16%"  stopColor="#f05272" stopOpacity="0.89"/>
          <stop offset="40%"  stopColor="#c82040" stopOpacity="0.86"/>
          <stop offset="68%"  stopColor="#901030" stopOpacity="0.83"/>
          <stop offset="88%"  stopColor="#640a22" stopOpacity="0.80"/>
          <stop offset="100%" stopColor="#420815" stopOpacity="0.78"/>
        </radialGradient>
        <radialGradient id="hg-ra" cx="38%" cy="30%" r="66%">
          <stop offset="0%"   stopColor="#ffa8ba" stopOpacity="0.90"/>
          <stop offset="45%"  stopColor="#da3058" stopOpacity="0.85"/>
          <stop offset="100%" stopColor="#9e1030" stopOpacity="0.80"/>
        </radialGradient>

        {/* 3-D lighting filter */}
        <filter id="f-3d" x="-6%" y="-6%" width="112%" height="112%"
          colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="hmap"/>
          <feDiffuseLighting in="hmap" surfaceScale="11" diffuseConstant="1.12"
            lightingColor="white" result="diff">
            <fePointLight x="138" y="82" z="275"/>
          </feDiffuseLighting>
          <feComposite in="diff" in2="SourceAlpha" operator="in" result="d-clip"/>
          <feComponentTransfer in="d-clip" result="d-amb">
            <feFuncR type="linear" slope="0.68" intercept="0.32"/>
            <feFuncG type="linear" slope="0.68" intercept="0.32"/>
            <feFuncB type="linear" slope="0.68" intercept="0.32"/>
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="d-amb"
            operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="d-color"/>
          <feSpecularLighting in="hmap" surfaceScale="11" specularConstant="1.35"
            specularExponent="26" lightingColor="white" result="spec">
            <fePointLight x="138" y="82" z="275"/>
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="s-clip"/>
          <feComposite in="d-color" in2="s-clip"
            operator="arithmetic" k1="0" k2="1" k3="0.78" k4="0"/>
        </filter>

        <filter id="f-3d-soft" x="-6%" y="-6%" width="112%" height="112%"
          colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="hmap"/>
          <feDiffuseLighting in="hmap" surfaceScale="9" diffuseConstant="1.05"
            lightingColor="white" result="diff">
            <fePointLight x="138" y="82" z="275"/>
          </feDiffuseLighting>
          <feComposite in="diff" in2="SourceAlpha" operator="in" result="d-clip"/>
          <feComponentTransfer in="d-clip" result="d-amb">
            <feFuncR type="linear" slope="0.68" intercept="0.32"/>
            <feFuncG type="linear" slope="0.68" intercept="0.32"/>
            <feFuncB type="linear" slope="0.68" intercept="0.32"/>
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="d-amb"
            operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="d-color"/>
          <feSpecularLighting in="hmap" surfaceScale="9" specularConstant="1.2"
            specularExponent="22" lightingColor="white" result="spec">
            <fePointLight x="138" y="82" z="275"/>
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="s-clip"/>
          <feComposite in="d-color" in2="s-clip"
            operator="arithmetic" k1="0" k2="1" k3="0.70" k4="0"/>
        </filter>

        <filter id="f-glow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="f-dof">
          <feGaussianBlur stdDeviation="1.4"/>
        </filter>
      </defs>

      {/* Drop shadow */}
      <path d={body} fill="rgba(70,0,18,0.14)"
        style={{ filter:'blur(22px)' }} transform="translate(7,16) scale(1.01)"/>

      {/* Great vessels (depth-of-field blurred) */}
      <path d="M 352 46 C 355 60,361 86,363 112 C 365 130,364 148,360 161"
        stroke="#c83860" strokeWidth="22" strokeLinecap="round" fill="none"
        opacity="0.50" filter="url(#f-dof)"/>
      <path d="M 228 142 C 224 116,222 90,226 66"
        stroke="#c83265" strokeWidth="28" strokeLinecap="round" fill="none"
        opacity="0.55" filter="url(#f-dof)"/>
      <path d="M 226 66 C 234 46,264 40,292 48 C 316 55,330 74,325 100"
        stroke="#c83265" strokeWidth="26" strokeLinecap="round" fill="none"
        opacity="0.53" filter="url(#f-dof)"/>
      <path d="M 325 100 C 333 120,335 146,329 168"
        stroke="#c83265" strokeWidth="24" strokeLinecap="round" fill="none"
        opacity="0.50" filter="url(#f-dof)"/>
      <path d="M 272 142 C 274 116,273 92,266 72"
        stroke="#aa2c52" strokeWidth="22" strokeLinecap="round" fill="none"
        opacity="0.52" filter="url(#f-dof)"/>
      <path d="M 266 72 C 252 58,226 52,206 60"
        stroke="#aa2c52" strokeWidth="16" strokeLinecap="round" fill="none"
        opacity="0.48" filter="url(#f-dof)"/>
      <path d="M 268 76 C 284 64,312 60,333 68"
        stroke="#aa2c52" strokeWidth="15" strokeLinecap="round" fill="none"
        opacity="0.43" filter="url(#f-dof)"/>
      <path d="M 112 208 C 132 203,155 200,174 204"
        stroke="#9a2c4e" strokeWidth="14" strokeLinecap="round" fill="none"
        opacity="0.42" filter="url(#f-dof)"/>
      <path d="M 110 238 C 130 234,154 232,172 236"
        stroke="#9a2c4e" strokeWidth="13" strokeLinecap="round" fill="none"
        opacity="0.37" filter="url(#f-dof)"/>
      <path d="M 382 290 C 398 285,418 280,432 276"
        stroke="#c03060" strokeWidth="16" strokeLinecap="round" fill="none"
        opacity="0.40" filter="url(#f-dof)"/>

      {/* Main heart body */}
      <path d={body} fill="url(#hg-body)" filter="url(#f-3d)"/>
      <path d={ra}   fill="url(#hg-ra)"  filter="url(#f-3d-soft)" opacity="0.94"/>
      <ellipse cx="178" cy="212" rx="56" ry="50"
        fill="url(#hg-ra)" filter="url(#f-3d-soft)"
        opacity="0.52" transform="rotate(-14 178 212)"/>

      {/* Interior anatomy */}
      <path d="M 252 162 C 255 224,257 296,258 388 C 258 428,256 462,254 494"
        stroke="rgba(255,140,160,0.38)" strokeWidth="1.3" fill="none"/>
      <path d="M 185 292 C 208 302,232 306,252 304"
        stroke="rgba(255,140,158,0.30)" strokeWidth="1.0" fill="none"/>
      <path d="M 175 338 C 202 346,228 348,252 344"
        stroke="rgba(255,140,158,0.26)" strokeWidth="0.9" fill="none"/>
      <path d="M 168 380 C 198 388,226 388,252 382"
        stroke="rgba(255,140,158,0.22)" strokeWidth="0.8" fill="none"/>
      <ellipse cx="204" cy="224" rx="30" ry="13" fill="none"
        stroke="rgba(255,175,190,0.35)" strokeWidth="1.3" transform="rotate(-18 204 224)"/>
      <ellipse cx="298" cy="233" rx="27" ry="12" fill="none"
        stroke="rgba(255,175,190,0.30)" strokeWidth="1.2" transform="rotate(12 298 233)"/>
      <ellipse cx="240" cy="161" rx="17" ry="10" fill="none"
        stroke="rgba(255,210,175,0.42)" strokeWidth="1.1"/>
      <ellipse cx="270" cy="155" rx="15" ry="9" fill="none"
        stroke="rgba(255,210,175,0.37)" strokeWidth="1.0"/>

      {/* Coronary arteries */}
      <path d="M 252 170 C 250 206,249 252,249 300 C 249 348,252 394,255 440"
        stroke="#ffacc0" strokeWidth="3.0" strokeLinecap="round" fill="none"
        opacity="0.52" filter="url(#f-glow)"/>
      <path d="M 251 222 C 237 230,218 236,198 239"
        stroke="#ffacc0" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.44"/>
      <path d="M 250 268 C 234 274,214 278,192 275"
        stroke="#ffacc0" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.37"/>
      <path d="M 250 316 C 232 322,210 324,190 320"
        stroke="#ffacc0" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.31"/>
      <path d="M 264 178 C 288 172,326 180,357 202 C 381 220,391 250,386 278 C 380 300,362 322,340 336"
        stroke="#ffacc0" strokeWidth="2.8" strokeLinecap="round" fill="none"
        opacity="0.49" filter="url(#f-glow)"/>
      <path d="M 373 256 C 359 270,342 278,324 280"
        stroke="#ffacc0" strokeWidth="1.7" strokeLinecap="round" fill="none" opacity="0.37"/>
      <path d="M 248 174 C 224 168,192 172,169 185 C 149 198,143 224,147 248"
        stroke="#ffacc0" strokeWidth="2.4" strokeLinecap="round" fill="none"
        opacity="0.46" filter="url(#f-glow)"/>
      <path d="M 149 274 C 145 292,149 316,161 330"
        stroke="#ffacc0" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.37"/>

      {/* Glass highlights */}
      <ellipse cx="184" cy="244" rx="44" ry="60" fill="white" opacity="0.065"
        transform="rotate(-18 184 244)" style={{ filter:'blur(4px)' }}/>
      <ellipse cx="170" cy="210" rx="18" ry="22" fill="white" opacity="0.28"
        transform="rotate(-22 170 210)" style={{ filter:'blur(3px)' }}/>
      <ellipse cx="314" cy="218" rx="32" ry="44" fill="white" opacity="0.048"
        transform="rotate(8 314 218)" style={{ filter:'blur(4px)' }}/>
      <path d="M 226 140 C 221 114,219 88,223 64 C 231 43,261 37,287 46"
        stroke="rgba(255,210,220,0.28)" strokeWidth="12"
        strokeLinecap="round" fill="none" style={{ filter:'blur(2px)' }}/>
      <path d="M 198 150 C 168 140,134 158,130 188 C 126 218,127 256,131 292"
        stroke="rgba(255,190,205,0.22)" strokeWidth="4" strokeLinecap="round" fill="none"/>
      <path d="M 308 150 C 338 142,368 160,373 188 C 378 218,377 256,373 292"
        stroke="rgba(255,190,205,0.15)" strokeWidth="4" strokeLinecap="round" fill="none"/>
    </svg>
  );
}
