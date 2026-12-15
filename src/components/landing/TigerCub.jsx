// A soft "3D" tiger cub drawn in code. `wire` shows the same cub as the unfinished 3D model.
// Drawn around (0,0); about 220 wide and 300 tall.
const TigerCub = ({ wire = false, id }) => {
  const g = (name) => `url(#${id}-${name})`;
  const line = { fill: "#fff", fillOpacity: 0.6, stroke: "#1fa398", strokeWidth: 1.6 };
  const part = (name) => (wire ? line : { fill: g(name) });
  const dark = wire ? { fill: "none", stroke: "#1fa398", strokeWidth: 1.2 } : { fill: "#3b1d10" };

  return (
    <g>
      <defs>
        <radialGradient id={`${id}-fur`} cx=".36" cy=".26" r=".85">
          <stop offset="0" stopColor="#FFD08A" />
          <stop offset=".45" stopColor="#FB9A34" />
          <stop offset="1" stopColor="#C9500B" />
        </radialGradient>
        <radialGradient id={`${id}-cream`} cx=".4" cy=".25" r=".9">
          <stop offset="0" stopColor="#FFFDF6" />
          <stop offset=".6" stopColor="#FFEBCB" />
          <stop offset="1" stopColor="#E9B98A" />
        </radialGradient>
        <radialGradient id={`${id}-eye`} cx=".5" cy=".7" r=".7">
          <stop offset="0" stopColor="#8A4B1C" />
          <stop offset="1" stopColor="#1D0D06" />
        </radialGradient>
        <radialGradient id={`${id}-nose`} cx=".4" cy=".2" r=".9">
          <stop offset="0" stopColor="#FF9D9D" />
          <stop offset="1" stopColor="#B23A4A" />
        </radialGradient>
      </defs>

      {/* Tail */}
      <path d="M58 118C112 122 128 84 112 52" fill="none" stroke={wire ? "#1fa398" : "#E0701A"} strokeWidth={wire ? 1.6 : 20} strokeLinecap="round" />
      {!wire && <path d="M115 66Q117 58 112 52" fill="none" stroke="#3b1d10" strokeWidth="20" strokeLinecap="round" />}

      {/* Body, legs and feet */}
      <ellipse cx="0" cy="84" rx="62" ry="66" {...part("fur")} />
      <ellipse cx="0" cy="94" rx="38" ry="48" {...part("cream")} />
      <path d="M-60 62Q-44 66-38 60 M-62 84Q-48 88-42 82 M60 62Q44 66 38 60 M62 84Q48 88 42 82" fill="none" stroke={wire ? "#1fa398" : "#3b1d10"} strokeWidth={wire ? 1.2 : 8} strokeLinecap="round" />
      <ellipse cx="-36" cy="142" rx="31" ry="19" {...part("fur")} />
      <ellipse cx="36" cy="142" rx="31" ry="19" {...part("fur")} />
      <ellipse cx="-38" cy="146" rx="17" ry="11" {...part("cream")} />
      <ellipse cx="38" cy="146" rx="17" ry="11" {...part("cream")} />

      {/* Arms: one resting, one waving */}
      <ellipse cx="-55" cy="84" rx="17" ry="33" transform="rotate(20 -55 84)" {...part("fur")} />
      <g>
        {!wire && <animateTransform attributeName="transform" type="rotate" values="-6 52 66;12 52 66;-6 52 66" dur="1.5s" repeatCount="indefinite" />}
        <ellipse cx="78" cy="38" rx="17" ry="36" transform="rotate(38 78 38)" {...part("fur")} />
        <circle cx="98" cy="14" r="18" {...part("cream")} />
      </g>

      {/* Ears */}
      <circle cx="-66" cy="-112" r="29" {...part("fur")} />
      <circle cx="66" cy="-112" r="29" {...part("fur")} />
      <circle cx="-65" cy="-109" r="16" {...part("cream")} />
      <circle cx="65" cy="-109" r="16" {...part("cream")} />

      {/* Head */}
      <ellipse cx="0" cy="-52" rx="98" ry="84" {...part("fur")} />
      {wire && (
        <g fill="none" stroke="#1fa398" strokeWidth="1" opacity=".7">
          <ellipse cx="0" cy="-52" rx="64" ry="84" />
          <ellipse cx="0" cy="-52" rx="28" ry="84" />
          <ellipse cx="0" cy="-52" rx="98" ry="50" />
          <ellipse cx="0" cy="-52" rx="98" ry="18" />
          <ellipse cx="0" cy="84" rx="24" ry="66" />
          <ellipse cx="0" cy="84" rx="62" ry="24" />
        </g>
      )}
      <path d="M-9-134Q0-104 9-134Z M-36-128Q-24-106-19-131Z M36-128Q24-106 19-131Z M-97-62Q-76-60-70-52-84-48-98-48Z M-93-30Q-76-34-68-28-78-20-87-17Z M97-62Q76-60 70-52 84-48 98-48Z M93-30Q76-34 68-28 78-20 87-17Z" {...dark} strokeLinejoin="round" />

      {/* Face */}
      <ellipse cx="-40" cy="-72" rx="17" ry="11" {...part("cream")} />
      <ellipse cx="40" cy="-72" rx="17" ry="11" {...part("cream")} />
      <ellipse cx="0" cy="-16" rx="45" ry="33" {...part("cream")} />
      <ellipse cx="-38" cy="-50" rx="16" ry="20" {...part("eye")} />
      <ellipse cx="38" cy="-50" rx="16" ry="20" {...part("eye")} />
      {!wire && (
        <>
          <circle cx="-33" cy="-58" r="6.500" fill="#fff" />
          <circle cx="43" cy="-58" r="6.500" fill="#fff" />
          <circle cx="-43" cy="-42" r="3" fill="#fff" opacity=".8" />
          <circle cx="33" cy="-42" r="3" fill="#fff" opacity=".8" />
          <ellipse cx="-66" cy="-18" rx="14" ry="9" fill="#FF6B4A" opacity=".35" />
          <ellipse cx="66" cy="-18" rx="14" ry="9" fill="#FF6B4A" opacity=".35" />
          <path d="M-17-8Q0 16 17-8Q0-2-17-8Z" fill="#7A1F2B" />
          <ellipse cx="-34" cy="-104" rx="34" ry="13" transform="rotate(-24 -34 -104)" fill="#fff" opacity=".2" />
        </>
      )}
      <path d="M0-20V-9M-24-12Q-12 0 0-9Q12 0 24-12" fill="none" stroke={wire ? "#1fa398" : "#6b2c16"} strokeWidth={wire ? 1.4 : 3.4} strokeLinecap="round" />
      <path d="M-13-31Q0-38 13-31Q10-18 0-18-10-18-13-31Z" {...part("nose")} />
    </g>
  );
};

export default TigerCub;
