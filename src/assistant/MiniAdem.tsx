import { useEffect, useId, useRef, type RefObject } from "react";

export type Mood = "idle" | "thinking" | "answering" | "pointing" | "knocking" | "laughing" | "jumping" | "dizzy";

/**
 * Mini Adem, the assistant: a small cartoon of Adem as an architect, drawn
 * from the portrait on the About sheet, with a site plan and a pencil.
 *
 * He is a jointed figure. Each joint is a pair of groups: the outer one
 * places the pivot, the inner one (class "ma-...") turns around it. Poses and
 * motion are CSS (globals.css, "Mini Adem"):
 *  - idle: reads the plan, blinks, looks up, pushes his glasses back
 *  - thinking: bends over the plan and draws a route on it
 *  - answering: rolls the plan up, waves and talks
 *  - pointing: turns to the page and points at what the answer is about
 *  - knocking, laughing, jumping, dizzy: short acts for the opening scene
 *  - watch: while idle, his eyes and head follow a mouse that comes near
 *  - enter: walks in with the plan rolled, then opens it (the cover)
 * With prefers-reduced-motion he stands still, plan open.
 */
const crops = {
  full: { x: 0, y: 8, w: 160, h: 226 },
  half: { x: 8, y: 12, w: 134, h: 162 },
};

/** Outlines are a darker shade of what they surround, not black. */
const LINE = { skin: "#9c5f45", hair: "#2b1c14", tee: "#8f897c", vest: "#74480f", denim: "#25303a", paper: "#6d6453", boot: "#3a2212" };

/** Gradients, fabric patterns and clips. Ids are per copy, since several can be on the page. */
type Ref = (name: string) => string;

function Defs({ id }: { id: (n: string) => string }) {
  const grad = (n: string, stops: [number, string][], v = false) => (
    <linearGradient id={id(n)} x1="0" y1="0" x2={v ? "0" : "1"} y2={v ? "1" : "0"}>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
  return (
    <defs>
      {grad("face", [[0, "#e3a582"], [0.3, "#f3c4a4"], [0.65, "#f0bb99"], [1, "#d1906d"]])}
      {grad("skin", [[0, "#d99a77"], [0.4, "#f1be9d"], [1, "#d59370"]])}
      {grad("hair", [[0, "#8a6a51"], [0.45, "#694e3b"], [1, "#46321f"]], true)}
      {grad("hairback", [[0, "#5a4231"], [1, "#35241a"]], true)}
      {grad("tee", [[0, "#dcd7cb"], [0.4, "#fdfcf9"], [1, "#d3cdbf"]])}
      {grad("vest", [[0, "#c98a35"], [0.5, "#edb45c"], [1, "#b97a29"]])}
      {grad("denim", [[0, "#48586a"], [0.42, "#7488a0"], [1, "#3b4958"]])}
      {grad("boot", [[0, "#b0784a"], [1, "#6b4022"]], true)}
      {grad("paper", [[0, "#d6ccb6"], [0.12, "#f6f1e5"], [0.85, "#f3eddf"], [1, "#cfc4ac"]])}
      {grad("roll", [[0, "#a99c81"], [0.4, "#fbf7ec"], [1, "#9c8f75"]])}
      {grad("pencil", [[0, "#f3c46f"], [0.5, "#e3a548"], [1, "#a86f1f"]])}
      <radialGradient id={id("blush")}>
        <stop offset="0" stopColor="#e2745a" stopOpacity=".5" />
        <stop offset="1" stopColor="#e2745a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id("iris")} cy=".65">
        <stop offset="0" stopColor="#a3b398" />
        <stop offset="1" stopColor="#526150" />
      </radialGradient>
      <pattern id={id("canvas")} width="2.400" height="2.400" patternUnits="userSpaceOnUse">
        <path d="M0 0h2.400M0 1.200h2.400" stroke="#6b430f" strokeWidth=".35" opacity=".5" />
        <path d="M0 0v2.400M1.200 0v2.400" stroke="#fff0cf" strokeWidth=".35" opacity=".45" />
      </pattern>
      <pattern id={id("twill")} width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path d="M0 0v2" stroke="#dbe6f2" strokeWidth=".55" opacity=".35" />
        <path d="M1 0v2" stroke="#1a232c" strokeWidth=".5" opacity=".35" />
      </pattern>
      <pattern id={id("grid")} width="5" height="5" patternUnits="userSpaceOnUse" x="-38" y="-22">
        <path d="M0 0h5M0 0v5" stroke="#8fa3b3" strokeWidth=".4" opacity=".55" />
      </pattern>
      <pattern id={id("stubble")} width="2.200" height="2.200" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
        <circle cx=".6" cy=".6" r=".3" fill="#6b4a38" />
        <circle cx="1.700" cy="1.600" r=".25" fill="#6b4a38" />
      </pattern>
      <clipPath id={id("faceclip")}>
        <path d={FACE} />
      </clipPath>
      <clipPath id={id("hairclip")}>
        <path d={FRINGE} />
      </clipPath>
    </defs>
  );
}

const FACE = "M57 54c0-12 9-18 23-18s23 6 23 18v22c0 7-2 13-6 18-4.500 5.500-10.500 9-17 9s-12.500-3.500-17-9c-4-5-6-11-6-18z";
const FRINGE =
  "M79 29c-4-6-11-7-17-3.500-3.500 0-6 3-7.500 6-4 3-6 8-6 12.500-2.500 4-2.500 9-1.500 13-1 5 0 9 2.500 12 .4 3 1.800 5.500 4 7 1.500-3.500 1-6 2.300-9 0-3 .6-5.500 2.200-7.500 1.500-1.500 2.500-4 2.500-6 2 .5 3-1.500 3.500-3.500 2 1 3.500-.5 4-2.500 5-1.500 9.500-4 12-8 3 3.500 6.500 5.500 10 6 .3 2.500 1.500 4.500 3 6 .5-1.500.5-3 .2-4.500 2.300 1.500 3.300 4 3.300 6.500 2.500 1.500 4 4 4.500 7 1.500 5 .8 11 2 15 3-2 4.500-5 4.700-8 2.300-3 2.800-7 1.800-11 .8-5 0-9-2-13 0-5-2.500-10-6.500-13-1.500-4-5-6.500-9-7-5-2.500-10-1.500-13 2.500z";
const LENSES =
  "M59.500 59.500h15.500c1.600 0 2.500 1 2.300 2.600l-1 7.600c-.5 3.600-2.700 5.800-6.300 5.800h-5.400c-3.600 0-5.600-2-6.100-5.600l-1.100-7.800c-.2-1.700.5-2.600 2.100-2.600zM100.500 59.500H85c-1.600 0-2.500 1-2.300 2.600l1 7.600c.5 3.600 2.700 5.800 6.300 5.800h5.400c3.600 0 5.600-2 6.100-5.600l1.100-7.800c.2-1.700-.5-2.600-2.100-2.600z";

function Leg({ side, fill }: { side: "l" | "r"; fill: Ref }) {
  const thigh = "M-9-3h18L8 28c-1 5-15 5-16 0z";
  const shin = "M-7.900-2c0-6 15.800-6 15.800 0L7 24H-7z";
  return (
    <g transform={`translate(${side === "l" ? 69.500 : 90.500} 166)`}>
      <g className={`ma-thigh ma-${side}`}>
        <g transform="translate(0 27)">
          <g className={`ma-shin ma-${side}`}>
            <g className={`ma-shoe ma-${side}`}>
              <path d="M-7.500 23H6c.5 3 3 4.500 6 5.500 3.500 1 5 3 5 6H-8z" fill={fill("boot")} stroke={LINE.boot} strokeWidth="1.200" />
              <path d="M-8.600 34h26.200v3H-8.600z" fill="#e9dfc9" stroke={LINE.boot} strokeWidth="1" />
              <path d="m4.500 26.500 3.500-1.500M7.500 28.500l3-1.800" stroke="#f1e6cf" strokeWidth="1" />
            </g>
            <path d={shin} fill={fill("denim")} stroke={LINE.denim} strokeWidth="1.200" />
            <path d={shin} fill={fill("twill")} />
            <path d="M-7.700 20.500H7.700l.3 5H-8z" fill="#8a9db3" stroke={LINE.denim} strokeWidth="1.100" />
          </g>
        </g>
        <path d={thigh} fill={fill("denim")} stroke={LINE.denim} strokeWidth="1.200" />
        <path d={thigh} fill={fill("twill")} />
        <path d="M-5 25c3 2 7 2 10 0M-4 21.500c2 1 4 1.200 6 .8" stroke={LINE.denim} strokeWidth=".9" opacity=".6" />
        {/* hides the outline across the knee */}
        <path d="M-6.500 27.500h13v4h-13z" fill={fill("denim")} />
        <path d="M-6.500 27.500h13v4h-13z" fill={fill("twill")} />
      </g>
    </g>
  );
}

/** Drawn as the arm on the left of the picture. The other one is its mirror image. */
function Arm({ side, fill }: { side: "l" | "r"; fill: Ref }) {
  return (
    <g transform={side === "r" ? "translate(160 0) scale(-1 1)" : undefined}>
      <g transform="translate(56 117)">
        <g className={`ma-upper ma-${side}`}>
          <g transform="translate(0 25)">
            <g className={`ma-fore ma-${side}`}>
              <path d="M-5.600-6c0-4 11.200-4 11.200 0 .3 9-1 17-1.600 25h-8c-.6-8-1.900-16-1.600-25z" fill={fill("skin")} stroke={LINE.skin} strokeWidth="1.200" />
              <g transform="translate(0 19)">
                <g className={`ma-hand ma-${side}`}>
                  {side === "r" && (
                    <g transform="translate(-1 5.500)">
                      <g className="ma-pen">
                        <path d="M-1.900-17h3.800V9h-3.800z" fill={fill("pencil")} stroke={LINE.vest} strokeWidth=".8" />
                        <path d="M-1.900-17h3.800v-2.500c0-1.800-3.800-1.800-3.800 0z" fill="#e59a86" stroke="#94503f" strokeWidth=".7" />
                        <path d="M-1.900-15.500h3.800" stroke="#e8e3d6" strokeWidth="1.700" strokeLinecap="butt" />
                        <path d="M-1.900 9h3.800L0 15z" fill="#f0d9b2" stroke={LINE.vest} strokeWidth=".7" />
                        <path d="M-.7 12.700h1.400L0 15z" fill="#241a14" stroke="#241a14" strokeWidth=".4" />
                      </g>
                    </g>
                  )}
                  <g className="ma-fist">
                    <path d="M-4-1c-2.300 1.300-2.700 4-2.300 7 .3 3.200 2.600 5 6.300 5s6-1.800 6.300-5c.3-3-.3-5.700-2.300-7z" fill={fill("skin")} stroke={LINE.skin} strokeWidth="1.200" />
                    <path d="M1.500 2.300c2 .3 3.600.3 4.700 0M1.200 5.200c2 .4 3.800.4 5.100 0M1.500 8c1.500.4 3 .3 4.200-.2" stroke={LINE.skin} strokeWidth=".9" />
                    <path d="M-3.500-1.500h7v3h-7z" fill="#eeba99" />
                  </g>
                  {side === "l" && (
                    <g className="ma-index">
                      <path d="M1.500 8V18.500" stroke={LINE.skin} strokeWidth="5" />
                      <path d="M1.500 7V18.500" stroke="#f1be9d" strokeWidth="3" />
                    </g>
                  )}
                  {side === "l" && (
                    <g className="ma-open">
                      {/* fingers, then the palm over their roots */}
                      <g stroke={LINE.skin} strokeWidth="4.600">
                        <path d="m-3.600 7-3 7.500M-1.200 8l-.9 9M1.500 8l1.400 8.600M3.700 7l3.400 6.500M4 2.500l5.500 3" />
                      </g>
                      <path d="M-4.200-1c-1.500 3-1.500 6 0 9 2 1.800 6.400 1.800 8.400 0 1.500-3 1.500-6 0-9z" fill="#f1be9d" stroke={LINE.skin} strokeWidth="1.100" />
                      <g stroke="#f1be9d" strokeWidth="2.800">
                        <path d="m-3.400 6.500-3.200 8M-1.100 7l-1 10M1.300 7l1.600 9.600M3.400 6.500l3.700 7M3 2l6.500 3.500" />
                      </g>
                      <path d="M-3.500-1.500h7v4h-7z" fill="#eeba99" />
                      <path d="M-2 4.500c1.500 1.300 3.500 1 4.500-.8" stroke={LINE.skin} strokeWidth=".8" opacity=".7" />
                    </g>
                  )}
                </g>
              </g>
            </g>
          </g>
          <path d="M-8.300 0c0-11 16.600-11 16.600 0l.6 18.500c-4 2.300-13.800 2.300-17.800 0z" fill={fill("tee")} stroke={LINE.tee} strokeWidth="1.200" />
          <path d="M-8.600 15.700c4 2 13.200 2 17.200 0" stroke={LINE.tee} strokeWidth=".8" opacity=".8" />
          <path d="M-3 5c1 3 .5 6-1 8M3.500 7c-.3 2 0 4 1 5.500" stroke={LINE.tee} strokeWidth=".9" opacity=".55" />
        </g>
      </g>
    </g>
  );
}

function Head({ fill }: { fill: Ref }) {
  return (
    <g transform="translate(80 103)">
      <g className="ma-head">
        <g transform="translate(-80 -103)">
          {/* hair behind the head */}
          <path d="M56 80c-4-1-6-4-7-8-3-2-3.500-6-2.500-9-1-3 0-6 1-9 0-12 7-25 21-29 5-1 8 0 11 2 4-3.500 10-4.500 15-2 12 4 18.500 15 19 28 1.500 3 1.500 6 .3 9 1 4 .2 7-2 10-.8 4-2.800 7-6.800 8z" fill={fill("hairback")} stroke={LINE.hair} strokeWidth="1.300" />
          {/* ears */}
          <path d="M57 70c-4-1-5.500 2-4.500 7s3.500 8 6.500 7zM103 70c4-1 5.500 2 4.500 7s-3.500 8-6.500 7z" fill="#e2a27f" stroke={LINE.skin} strokeWidth="1.200" />
          <path d="M55 73.500c.3 2.500 1 4.500 2.300 6M105 73.500c-.3 2.500-1 4.500-2.300 6" stroke={LINE.skin} strokeWidth=".9" />
          <path d={FACE} fill={fill("face")} stroke={LINE.skin} strokeWidth="1.300" />
          <g clipPath={fill("faceclip")}>
            {/* shadow the hair casts, stubble, shade under the jaw */}
            <path d={FRINGE} transform="translate(1 4)" fill="#a8623f" opacity=".32" />
            <path d="M57 80c4 5 8 6 12 5.500 6-1.500 16-1.500 22 0 4 .5 8-.5 12-5.500v24H57z" fill={fill("stubble")} opacity=".26" />
            <path d="M60 92c6 6.500 13 8.500 20 8.500s14-2 20-8.500v14H60z" fill="#b8704c" opacity=".3" />
            <path d="M97 50c3 12 3 30-3 46l12-6V50z" fill="#a8623f" opacity=".2" />
          </g>
          {/* everything that shifts when he turns */}
          <g className="ma-face">
            <circle cx="65.500" cy="80" r="6" fill={fill("blush")} />
            <circle cx="94.500" cy="80" r="6" fill={fill("blush")} />
            <g className="ma-eyes">
              <path d="M62.600 66.800c1.800-4 9-4 10.800 0-2 4-8.800 4-10.800 0zM86.600 66.800c1.800-4 9-4 10.800 0-2 4-8.800 4-10.800 0z" fill="#fdfbf6" />
              <g className="ma-pupils">
                <circle cx="68" cy="66.600" r="3" fill={fill("iris")} stroke="#3e4b3c" strokeWidth=".5" />
                <circle cx="92" cy="66.600" r="3" fill={fill("iris")} stroke="#3e4b3c" strokeWidth=".5" />
                <circle cx="68" cy="66.600" r="1.500" fill="#1d1611" />
                <circle cx="92" cy="66.600" r="1.500" fill="#1d1611" />
                <circle cx="69.100" cy="65.500" r=".85" fill="#fff" />
                <circle cx="93.100" cy="65.500" r=".85" fill="#fff" />
              </g>
              <path d="M62.200 66.500c2-3.800 9.600-3.800 11.600 0-3-2.700-8.600-2.700-11.600 0zM86.200 66.500c2-3.800 9.600-3.800 11.600 0-3-2.700-8.600-2.700-11.600 0z" fill="#dfa07c" />
              <path d="M62 66.800c2.800-3.200 9.200-3.200 12 0M86 66.800c2.800-3.200 9.200-3.200 12 0" stroke="#3a261b" strokeWidth="1.400" />
              <path d="M65 71.300c2 .8 4.500.8 6.300 0M88.800 71.300c2 .8 4.500.8 6.300 0" stroke={LINE.skin} strokeWidth=".7" opacity=".6" />
            </g>
            <g className="ma-brows" fill="#5d4433">
              <path d="M61 57c3-3 8.500-3.600 12.500-1.200-4-.6-8.500-.3-12.500 1.200zM99 57c-3-3-8.500-3.600-12.500-1.200 4-.6 8.500-.3 12.500 1.200z" stroke="#5d4433" strokeWidth=".9" />
            </g>
            {/* nose: side shade, tip, highlight */}
            <path d="M81.500 66c.6 3 2.800 6.500 2.600 9-1.200 1.600-2.600 1.700-4.100 1.700" fill="#c98560" opacity=".45" />
            <path d="M75.800 76c.8 1.500 2.200 1.200 3 .9.800.5 1.800.5 2.600 0 1 .3 2.300.4 2.900-1.100" stroke={LINE.skin} strokeWidth="1.100" />
            <path d="M79 69.500v3.500" stroke="#fff" strokeWidth="1.500" opacity=".35" />
            {/* clear glasses: shadow on the skin, frame, glare */}
            <g className="ma-glasses">
              <path d={`${LENSES}M77 63c1.800-1.500 4.200-1.500 6 0`} transform="translate(.5 1.500)" stroke="#8e5237" strokeWidth="2.200" opacity=".35" />
              <path d={LENSES} fill="#fff" fillOpacity=".14" />
              <path d={`${LENSES}M77 63c1.800-1.500 4.200-1.500 6 0M57.500 61.500l-2 .8M102.500 61.500l2 .8`} stroke="#b9b3a6" strokeWidth="2.700" />
              <path d={`${LENSES}M77 63c1.800-1.500 4.200-1.500 6 0M57.500 61.500l-2 .8M102.500 61.500l2 .8`} stroke="#fdfcf8" strokeWidth="1.700" />
              <path d="m62 71.500 5.300-9.500h2.700l-6 11zM87.500 71.500l5.300-9.500h2.700l-6 11z" fill="#fff" opacity=".28" />
            </g>
            {/* mouth: closed smile, and an open one for talking */}
            <g className="ma-smile">
              <path d="M72 88c4.500 3.600 11.500 3.600 16 0" stroke="#96433a" strokeWidth="1.700" />
              <path d="M75.500 91.800c3 1.200 6 1.200 9 0" stroke="#cf7f68" strokeWidth="1.700" opacity=".75" />
            </g>
            <g className="ma-talk">
              <path d="M73 87.500c4.500 1 9.500 1 14 0 0 5.500-3 8.500-7 8.500s-7-3-7-8.500z" fill="#6e2620" stroke="#8b3d33" strokeWidth="1.200" />
              <path d="M74.500 88.300c3.500.7 7.500.7 11 0l-.5 2c-3 .8-7 .8-10 0z" fill="#fbf7f0" />
              <path d="M76 93.700c2-1.800 6-1.800 8 0-2 2.200-6 2.200-8 0z" fill="#d4705f" />
            </g>
            {/* moustache, with a few hairs drawn in */}
            <path d="M79.500 81.500c-1.500-1-3.600-1-5.300.1-2.400 1.600-5.200 3.100-8.700 3.700 4.300 1.900 10.700 1.700 14.200-.3zM80.500 81.500c1.500-1 3.600-1 5.300.1 2.400 1.600 5.200 3.100 8.700 3.700-4.300 1.900-10.700 1.700-14.200-.3z" fill="#77563f" stroke="#5d4130" strokeWidth=".7" />
            <path d="M70 84.300l2.300-1.500M73 85l2-2.300M76.300 85l1.200-2.600M90 84.300l-2.300-1.500M87 85l-2-2.300M83.700 85l-1.200-2.600" stroke="#a98468" strokeWidth=".7" />
          </g>
          {/* a loose tuft, tucked under the front hair */}
          <g transform="translate(93 30)">
            <g className="ma-tuft">
              <path d="M-7 4c1-5 3.500-9.500 8-12.500-.8 2.500-.7 4.300 0 6 1.300-1.800 3-2.800 5.200-3-1.700 3-1.200 6.500.8 10.500z" fill="#6b4f3b" stroke={LINE.hair} strokeWidth="1.200" />
              <path d="M-3 2c.5-3 1.500-5.500 3-7.500M2.500 2c0-2 .5-3.300 1.500-4.500" stroke="#b08c6c" strokeWidth=".9" />
            </g>
          </g>
          {/* hair in front, with strands that follow the sweep */}
          <path d={FRINGE} fill={fill("hair")} stroke={LINE.hair} strokeWidth="1.300" />
          <g clipPath={fill("hairclip")}>
            <path d="M78 31c-8-1-14 6-20 10-5 4-7 12-8 20M76 34c-7 2-11 8-17 11-4 4-5 10-6 16M82 31c7-1 11 5 17 8 5 4 8 11 9 19M84 34c6 1 9 5 14 8 4 4 6 10 7 16" stroke="#35241a" strokeWidth="1.300" opacity=".65" />
            <path d="M74 27c-7-2-13 2-17 8-4 4-6 9-7 14M77 32c-6 1-10 6-15 8.500M86 27.500c8-1 14 4 17 11 3 4 5 9 5.500 14M85 31.500c5 .5 8 4 12 6" stroke="#b08c6c" strokeWidth="1.300" opacity=".75" />
            <path d="M68 25.500c-4 .5-8 4-10 8M94 26.500c4 1.500 7 4 8.500 8" stroke="#d5b18c" strokeWidth="1.500" opacity=".55" />
            <path d="M110 40c3 10 2 24-2 34" stroke="#e3a548" strokeWidth="2.500" opacity=".35" />
          </g>
          <path d="M50 54c-2.500-1-4.500-.7-6 .7 1.700.9 3.200 2.300 4.500 4.300M49 66c-2 0-3.300.7-4 2 1.500.2 3 .9 4.500 2.300" fill="#573f2e" stroke={LINE.hair} strokeWidth="1" />
        </g>
      </g>
    </g>
  );
}

/** The site plan: a sheet between two rolls that slide together when it closes. */
function Plan({ fill }: { fill: Ref }) {
  const roll = (x: number) => (
    <>
      <path d={`M${x}-24h7v48h-7z`} fill={fill("roll")} stroke={LINE.paper} strokeWidth="1.100" />
      <path d={`M${x}-24c1.500-1.800 5.500-1.800 7 0-1.500 1.800-5.500 1.800-7 0z`} fill="#e9e0cb" stroke={LINE.paper} strokeWidth=".9" />
      <path d={`M${x + 2.500}-24c.5-.6 1.700-.6 2.200 0`} stroke={LINE.paper} strokeWidth=".7" />
    </>
  );
  return (
    <g transform="translate(80 151)">
      <g className="ma-plan">
        <g className="ma-sheet">
          <path d="M-38-22c25 1.500 51 1.500 76 0v44c-25 1.500-51 1.500-76 0z" fill={fill("paper")} stroke={LINE.paper} strokeWidth="1.100" />
          <path d="M-38-22h76v44h-76z" fill={fill("grid")} />
          <path d="M-31-15h28v13h-28zM-3-15H15v21H-3zM-31-2v17h19V6M-12 15h27V6M15-8h16v23H15" stroke="#3f5163" strokeWidth="1.700" strokeLinejoin="miter" />
          <path d="M-31-15h28v13h-28z" fill="#7fa0b8" opacity=".18" />
          <path d="M15-8h16v23H15z" fill="#e3a548" opacity=".2" />
          <path d="M-31-8h9M6-15v8M23 15V5h8M-22-2a6 6 0 0 1 6-6M15-1a6 6 0 0 0-6 6" stroke="#3f5163" strokeWidth=".8" />
          <path d="M-31-18.500h28M-31-19.700v2.400M-3-19.700v2.400" stroke="#3f5163" strokeWidth=".6" />
          <path className="ma-route" pathLength={1} d="M-26 10c4-9 10-3 14-8s10 0 13 5 12 3 13-4 6-9 12-7" stroke="#d2601a" strokeWidth="2" />
          <path d="M26-1c-2.300-2.600-3.200-3.900-3.200-5.400a3.200 3.200 0 0 1 6.400 0c0 1.500-.9 2.800-3.200 5.400z" fill="#d2601a" stroke="#7d3409" strokeWidth=".7" />
          <circle cx="26" cy="-6.500" r="1.100" fill="#fff" />
          <path d="M-13-22.800v45.600M13-22.800v45.600" stroke="#b7ab91" strokeWidth=".7" opacity=".7" />
        </g>
        <g className="ma-roll ma-l">{roll(-42)}</g>
        <g className="ma-roll ma-r">{roll(35)}</g>
      </g>
    </g>
  );
}

function Torso({ fill }: { fill: Ref }) {
  const left = "M54 112c4-3 9-4.500 13-5.300 1 14 4 28 4 64.300H52z";
  const right = "M106 112c-4-3-9-4.500-13-5.300-1 14-4 28-4 64.300h19z";
  return (
    <>
      <path d="M71.500 94h17v17h-17z" fill="#cf8f6b" stroke={LINE.skin} strokeWidth="1.100" />
      <path d="M71.500 98c5 6 12 6.500 17 3v-7h-17z" fill="#9c5a3b" opacity=".45" />
      <path d="M54 112c5-4 11-5 16-6 4 7 16 7 20 0 5 1 11 2 16 6l1 58H53z" fill={fill("tee")} stroke={LINE.tee} strokeWidth="1.200" />
      <path d="M70 106c3 9.500 17 9.500 20 0M71.500 106c3 7 14 7 17 0" stroke={LINE.tee} strokeWidth=".9" />
      <path d="M74 124c2 5 2 11 0 17M86 128c-2 6-1 12 1 17M77 148c2 3 5 3 7 0" stroke="#a9a293" strokeWidth="1" opacity=".6" />
      {/* belt */}
      <path d="M53 165h54v6H53z" fill="#6b4022" stroke={LINE.boot} strokeWidth="1" />
      <path d="M76 164.500h8v7h-8z" fill="#e8c069" stroke={LINE.vest} strokeWidth="1" />
      {[left, right].map((d) => (
        <g key={d}>
          <path d={d} fill={fill("vest")} stroke={LINE.vest} strokeWidth="1.300" />
          <path d={d} fill={fill("canvas")} />
        </g>
      ))}
      <path d="M65 108.500c1 14 4 27 4 60.500M95 108.500c-1 14-4 27-4 60.500M53.500 168h15M91.500 168h15" stroke="#ffe3ad" strokeWidth=".8" strokeDasharray="2 1.500" opacity=".8" />
      <path d="M55.500 149h11.500v12H55zM104.500 149H93v12h12z" fill="#c78834" stroke={LINE.vest} strokeWidth="1" />
      <path d="M55 149h12.500v3.500c-4 1.500-8.500 1.500-12.500 0zM105 149H92.500v3.500c4 1.500 8.500 1.500 12.500 0z" fill="#e2a64c" stroke={LINE.vest} strokeWidth="1" />
      <circle cx="61.300" cy="151.700" r=".9" fill="#5d3a0c" />
      <circle cx="98.700" cy="151.700" r=".9" fill="#5d3a0c" />
      <path d="M67 106.700c1.500 6 2 11 2.300 16l-6-4zM93 106.700c-1.500 6-2 11-2.300 16l6-4z" fill="#d99a3c" stroke={LINE.vest} strokeWidth="1.100" />
    </>
  );
}

/** Sets --ex and --ey (-1 to 1, towards the mouse) on the figure while a mouse is near and moving. */
function useWatch(ref: RefObject<SVGSVGElement | null>, on: boolean | number) {
  useEffect(() => {
    const el = ref.current;
    if (!on || !el || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let still = 0;
    const stop = () => el.removeAttribute("data-watch");
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.3);
        window.clearTimeout(still);
        if (Math.hypot(dx, dy) > (on === true ? 520 : Number(on))) return stop();
        const clamp = (v: number) => Math.max(-1, Math.min(1, v / 140));
        el.style.setProperty("--ex", String(clamp(dx) * (el.classList.contains("ma-flip") ? -1 : 1)));
        el.style.setProperty("--ey", String(clamp(dy)));
        el.setAttribute("data-watch", "");
        // Back to reading the plan once the mouse rests.
        still = window.setTimeout(stop, 2500);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      window.clearTimeout(still);
      stop();
    };
  }, [ref, on]);
}

type Props = { mood?: Mood; crop?: keyof typeof crops; enter?: boolean; flip?: boolean; watch?: boolean | number; className?: string };

export function MiniAdem({ mood = "idle", crop = "half", enter = false, flip = false, watch = false, className = "" }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  useWatch(ref, watch);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `ma${uid}-${n}`;
  const fill: Ref = (n) => `url(#${id(n)})`;
  const c = crops[crop];
  return (
    <svg ref={ref} viewBox={`0 0 ${c.w} ${c.h}`} className={`mini-adem ${enter ? "ma-enter" : ""} ${flip ? "ma-flip" : ""} ${className}`} data-mood={mood} fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <Defs id={id} />
      {/* Cropped with a shift, not the viewBox origin, so the CSS pivots stay at 0 0. */}
      <g transform={`translate(${-c.x} ${-c.y})`}>
        <Leg side="l" fill={fill} />
        <Leg side="r" fill={fill} />
        <g className="ma-body">
          {/* The upper body leans from the hips. */}
          <g transform="translate(80 170)">
            <g className="ma-lean">
              <g transform="translate(-80 -170)">
                <Torso fill={fill} />
                <Head fill={fill} />
                <Plan fill={fill} />
                <Arm side="l" fill={fill} />
                <Arm side="r" fill={fill} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
