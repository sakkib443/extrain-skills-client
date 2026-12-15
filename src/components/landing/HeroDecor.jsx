import styles from "./HeroDecor.module.css";

const Grad = ({ id, from, mid, to }) => (
  <radialGradient id={`decor-${id}`} cx=".34" cy=".24" r=".9">
    <stop offset="0" stopColor={from} />
    <stop offset=".5" stopColor={mid} />
    <stop offset="1" stopColor={to} />
  </radialGradient>
);
const fill = (id) => `url(#decor-${id})`;

const Coin = () => (
  <svg viewBox="0 0 100 100">
    <ellipse cx="54" cy="53" rx="45" ry="46" fill="#C97A06" />
    <circle cx="48" cy="48" r="46" fill={fill("gold")} />
    <circle cx="48" cy="48" r="35" fill="none" stroke="#FFF0B8" strokeWidth="3.500" />
    <text x="48" y="66" fontSize="50" fontWeight="700" textAnchor="middle" fill="#9A5A00">৳</text>
  </svg>
);

const Clapper = () => (
  <svg viewBox="0 0 120 108">
    <rect x="6" y="38" width="108" height="66" rx="13" fill={fill("teal")} />
    <path d="M6 51a13 13 0 0 1 13-13h82a13 13 0 0 1 13 13v5H6z" fill="#0B5953" />
    <path d="M24 38l-12 18h16l12-18zM58 38L46 56h16l12-18zM92 38L80 56h16l12-18z" fill="#fff" />
    <g transform="rotate(-13 10 36)">
      <rect x="6" y="16" width="108" height="19" rx="7" fill="#0B5953" />
      <path d="M18 16l12 19h16L34 16zM52 16l12 19h16L68 16zM86 16l12 19h12V23l-8-7z" fill="#fff" />
    </g>
    <path d="M52 68v24l21-12z" fill="#fff" />
  </svg>
);

const Play = () => (
  <svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="47" fill={fill("orange")} />
    <ellipse cx="38" cy="24" rx="22" ry="10" fill="#fff" opacity=".35" transform="rotate(-24 38 24)" />
    <path d="M40 31q0-5 5-3l26 18q5 4 0 8L45 72q-5 2-5-3z" fill="#fff" />
  </svg>
);

const Like = () => (
  <svg viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="47" fill={fill("blue")} />
    <rect x="25" y="46" width="12" height="29" rx="4" fill="#fff" />
    <path d="M41 73V48l12-22q10 0 8 12l-2 8h13q8 1 6 9l-4 15q-2 6-8 6H48q-4 0-7-3z" fill="#fff" />
  </svg>
);

const Heart = () => (
  <svg viewBox="0 0 100 92">
    <path d="M50 90C-18 46 8-6 36 4q10 4 14 14Q54 8 64 4c28-10 54 42-14 86z" fill={fill("pink")} />
    <ellipse cx="27" cy="25" rx="11" ry="7" fill="#fff" opacity=".5" transform="rotate(-38 27 25)" />
  </svg>
);

const Reel = () => (
  <svg viewBox="0 0 110 100">
    <path d="M50 96h56v-13H50z" fill="#4B3BA8" />
    <circle cx="50" cy="50" r="47" fill={fill("violet")} />
    {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="50" cy="23" r="11.500" fill="#fff" transform={`rotate(${a} 50 50)`} />)}
    <circle cx="50" cy="50" r="7" fill="#fff" />
  </svg>
);

const Note = () => (
  <svg viewBox="0 0 70 80">
    <path d="M24 14l38-10v46M24 14v48" fill="none" stroke="#6A56D6" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
    <ellipse cx="15" cy="64" rx="14" ry="11" fill={fill("violet")} /><ellipse cx="53" cy="53" rx="14" ry="11" fill={fill("violet")} />
  </svg>
);

const Star = ({ color }) => <svg viewBox="0 0 24 24"><path d="M12 0Q13.500 10.500 24 12 13.500 13.500 12 24 10.500 13.500 0 12 10.500 10.500 12 0Z" fill={color} /></svg>;

const ITEMS = [
  ["clapper", <Clapper key="c" />], ["coin", <Coin key="o" />], ["heart", <Heart key="h" />], ["like", <Like key="l" />],
  ["play", <Play key="p" />], ["reel", <Reel key="r" />], ["note", <Note key="n" />], ["coinSmall", <Coin key="s" />],
  ["star", <Star key="a" color="#F5A400" />], ["starSmall", <Star key="b" color="#EA580C" />],
];

const HeroDecor = () => (
  <div aria-hidden="true" className={styles.layer}>
    <svg width="0" height="0" className="absolute">
      <defs>
        <Grad id="gold" from="#FFF2B0" mid="#FFC93C" to="#E08A00" />
        <Grad id="teal" from="#8FEAE2" mid="#2BB5AB" to="#0B7F79" />
        <Grad id="orange" from="#FFC49A" mid="#F97B35" to="#D2460A" />
        <Grad id="blue" from="#9CC9FF" mid="#3D8BF5" to="#1559C4" />
        <Grad id="pink" from="#FFC2CF" mid="#FB5C7F" to="#D21F4E" />
        <Grad id="violet" from="#CFC5FF" mid="#8D7BEE" to="#5A46C4" />
      </defs>
    </svg>
    {ITEMS.map(([name, art]) => <span key={name} className={`${styles.item} ${styles[name]}`}>{art}</span>)}
  </div>
);

export default HeroDecor;
