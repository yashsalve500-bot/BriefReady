export function Flourish() {
  return (
    <svg
      viewBox="0 0 54 52"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <path d="M6 25Q13 13 14 5M17 32Q29 20 40 16M23 42l24-2" strokeWidth="4" />
    </svg>
  );
}

function Pines({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${h / 50})`}
      d="M0 0l-3 12 1-1-4 10 3-1-5 10 4-1-6 11 4-2-6 10 11-2v5h2v-5l10 2-6-10 4 2-6-12 4 2-5-11 3 2-4-10 1 1Z"
    />
  );
}
function Birds({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke="#332958"
      strokeWidth="1.3"
      strokeLinecap="round"
    >
      <path d="M0 0q5 0 7 4 2-6 8-6M21 10q4-1 6 2 2-4 5-4M-9 14q4 0 5 2 1-3 5-4" />
    </g>
  );
}
function Lake() {
  return (
    <>
      <circle cx="175" cy="43" r="27" fill="#fff7d6" />
      <Birds x={88} y={23} />
      <path
        fill="#b29af0"
        d="M0 49L38 22 84 55 121 34 157 60 197 49 241 18 304 56V118H0"
      />
      <path
        fill="#8e76e1"
        d="M0 44L39 40 105 69 155 57 183 63 261 36 304 28V118H0"
      />
      <path fill="#6952bf" d="M0 55Q55 40 153 79L0 93M304 42L197 75 304 85" />
      <path fill="#c8bcff" d="M0 74H304V120H0Z" />
      <path
        fill="#fff5d8"
        d="M160 75h34l-14 3 10 2-24 2 13-3Zm-6 11h40l-28 2 18 4-29 3 19-4Z"
      />
      <path d="M0 62Q91 84 129 86L0 94ZM304 48L209 85 304 93Z" fill="#4b3e9d" />
      <g fill="#322776">
        {Array.from({ length: 34 }, (_, i) => (
          <Pines
            key={i}
            x={i % 2 ? 304 - i * 2.6 : i * 2.8}
            y={14 + i * 1.95 + Math.sin(i * 57) * 12}
            h={82 - i * 1.68}
          />
        ))}
        <path d="M0 79Q78 92 126 120H0M304 72L166 120H304" />
      </g>
      <path d="M126 92h16l-4 3h-9Z" fill="#312077" />
      <path d="M135 91V72l-9 19Zm2 0h6l-6-12Z" fill="white" />
    </>
  );
}
function Courtyard() {
  return (
    <>
      <circle cx="188" cy="38" r="26" fill="#fff6bc" />
      <path d="M0 66Q65 31 160 70T302 45V120H0" fill="#f89565" />
      <path d="M0 85Q90 47 166 89T304 70V120H0" fill="#da6949" />
      <path d="M0 0H156V120H132V62a38 38 0 0 0-76 0v58H0Z" fill="#ffb77e" />
      <path
        d="M0 0H94L0 107ZM56 120V62a38 38 0 0 1 61-30Q73 19 73 70V120"
        fill="#d56346"
      />
      <path d="M0 103L56 76V120H0M132 85l24-23v58h-24" fill="#f58b57" />
      <path d="M202 120V61a47 47 0 0 1 94 0v59" fill="#ffdb9f" />
      <path d="M223 120V65a27 27 0 0 1 54 0v55" fill="#9f3e35" />
      <path d="M238 120V67q0-29 25-25l14 13V120" fill="#60243a" />
      <path d="M120 120v-9h23v-9h22v-9h23v-9h23v-8h99v44" fill="#ffc184" />
      <path d="M211 76h99v44H120v-9h23v-9h22v-9h23v-9h23" fill="#e17149" />
      <path
        d="M188 84h120m-143 9h140m-163 9h168m-190 9h190"
        stroke="#ffb979"
        strokeWidth="2"
      />
      <g fill="#64243c">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            transform={`translate(9 126) rotate(${i * 11 - 24})`}
            d={`M0 0 Q-10 -40 1 -${58 + 22 * Math.cos(i * 7)} Q9 -27 0 0`}
          />
        ))}
      </g>
      <Birds x={91} y={47} />
    </>
  );
}
function Coast() {
  return (
    <>
      <circle cx="97" cy="40" r="25" fill="#fff6c9" />
      <path d="M0 49Q44 44 68 63L135 71H0" fill="#73c9bd" />
      <path d="M0 60H304V120H0" fill="#56c1c4" />
      <path
        d="M0 68q78 7 213 0L55 79 0 76ZM0 84l196-6L0 98Zm124 17L0 113v7Z"
        fill="#199cae"
      />
      <path
        d="M0 64h85L0 68Zm85 5h31l-9 2H86l15 3-31 1 24-3ZM0 78h72L0 81Zm35 16 103-11-50 9Z"
        fill="#cffcea"
      />
      <path d="M136 91L177 63 204 56 269 52 310 35V120H80" fill="#215b74" />
      <path d="M182 62l-18 26 41-13-20 24 78-22 9-28Z" fill="#318586" />
      <path
        d="M143 85Q168 44 239 52L304 28V53Q269 48 248 61T143 85"
        fill="#82bf73"
      />
      <path d="M195 58l5-32h12l5 32Z" fill="#fff8e0" />
      <path d="M206 26h6l5 32h-8" fill="#afd5d1" />
      <path d="M198 40h16l1 8h-18ZM197 20l9-7 9 7Z" fill="#f56343" />
      <path
        d="M200 20h12v7h-12Zm-4 7h20M206 14v-4"
        fill="#234863"
        stroke="#234863"
        strokeWidth="2"
      />
      <path d="M203 21h5v5h-5" fill="#ffe49d" />
      <path d="M89 120Q170 95 209 94L304 58V120" fill="#14445a" />
      <g fill="#105266">
        {Array.from({ length: 12 }, (_, i) => (
          <Pines
            key={i}
            x={260 + i * 4}
            y={36 - i * 2 + 9 * Math.sin(i)}
            h={53}
          />
        ))}
      </g>
      <path d="M140 120Q201 92 233 97T304 75V120" fill="#389a7e" />
      <Birds x={130} y={22} />
    </>
  );
}
export function Art({ i }: { i: number }) {
  const id = "scene" + i;
  return (
    <svg
      className="landscape"
      viewBox="0 0 304 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={["#b3a1ff", "#ff9965", "#79d4df"][i]} />
          <stop offset=".7" stopColor={["#ffd8f0", "#ffdfab", "#e2f7d7"][i]} />
        </linearGradient>
        <filter id={id + "grain"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".65"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path d="M0 0H304V120H0Z" fill={`url(#${id})`} />
      {[<Lake />, <Courtyard />, <Coast />][i]}
      <path
        d="M0 0H304V120H0Z"
        filter={`url(#${id}grain)`}
        opacity=".18"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
