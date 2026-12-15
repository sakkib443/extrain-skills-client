import { LuAward, LuHand, LuMic, LuPhone, LuVideo } from "react-icons/lu";
import styles from "./HeroIllustration.module.css";

const INK = "#061b1b";
const TEAL = "#0b7f79";
const ORANGE = "#EA580C";

const photo = (id, w, h, extra = "") =>
    `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80&auto=format${extra}`;

const MENTOR = photo("1568602471122-7832951cc4c5", 1100, 752);
const LESSON = photo("1498050108023-c5249f4df085", 320, 250);
const STUDENTS = [
    { y: 152, src: photo("1580489944761-15a19d654956", 280, 212, "&crop=faces") },
    { y: 231, src: photo("1507003211169-0a1dd7228f2d", 280, 212, "&crop=faces") },
    { y: 310, src: photo("1573496359142-b8d87734a5a2", 280, 212, "&crop=faces") },
];

const CONTROLS = [
    { Icon: LuMic, bg: "#ffffff24" },
    { Icon: LuVideo, bg: "#ffffff24" },
    { Icon: LuHand, bg: "#ffffff24" },
    { Icon: LuPhone, bg: "#e5483d" },
];

const HeroIllustration = ({ liveLabel, recordedLabel, recordedNote, certificateLabel }) => (
    <svg
        viewBox="0 0 640 570"
        className={styles.art}
        role="img"
        aria-label={`${liveLabel}, ${recordedLabel}, ${certificateLabel}`}
    >
        <defs>
            <linearGradient id="hero-backdrop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#62d3cc" />
                <stop offset="1" stopColor="#128c85" />
            </linearGradient>
            <linearGradient id="hero-orange" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FB8A3C" />
                <stop offset="1" stopColor="#EA580C" />
            </linearGradient>
            <pattern id="hero-dots" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="2.5" fill="#8fd3cd" />
            </pattern>
            <clipPath id="hero-mentor">
                <rect x="54" y="84" width="442" height="302" rx="18" />
            </clipPath>
            <clipPath id="hero-lesson">
                <rect x="318" y="412" width="104" height="80" rx="14" />
            </clipPath>
            {STUDENTS.map(({ y }) => (
                <clipPath key={y} id={`hero-student-${y}`}>
                    <rect x="71" y={y} width="92" height="69" rx="12" />
                </clipPath>
            ))}
        </defs>

        {/* Backdrop */}
        <rect x="0" y="20" width="126" height="126" fill="url(#hero-dots)" />
        <rect className={styles.backdrop} x="130" y="44" width="450" height="450" rx="130" fill="url(#hero-backdrop)" />
        <circle className={styles.sun} cx="562" cy="92" r="48" fill="url(#hero-orange)" />

        {/* Live class */}
        <g className={styles.window}>
            <rect x="40" y="70" width="470" height="330" rx="30" fill="#fff" />
            <rect x="54" y="84" width="442" height="302" rx="18" fill="#d5dcdd" />
            <image href={MENTOR} x="54" y="84" width="442" height="302" preserveAspectRatio="xMidYMid slice" clipPath="url(#hero-mentor)" />

            <rect x="70" y="100" width={liveLabel.length > 10 ? 156 : 138} height="38" rx="19" fill="#fff" />
            <circle className={styles.live} cx="89" cy="119" r="6" fill="#e5483d" />
            <circle cx="89" cy="119" r="6" fill="#e5483d" />
            <text x="104" y="126" fill={INK} fontSize="20" fontWeight="600">
                {liveLabel}
            </text>

            {STUDENTS.map(({ y, src }) => (
                <g key={y}>
                    <rect x="68" y={y - 3} width="98" height="75" rx="15" fill="#fff" />
                    <image href={src} x="71" y={y} width="92" height="69" preserveAspectRatio="xMidYMid slice" clipPath={`url(#hero-student-${y})`} />
                </g>
            ))}

            {/* A student raises a hand */}
            <g className={styles.hand}>
                <circle cx="163" cy="236" r="18" fill="url(#hero-orange)" stroke="#fff" strokeWidth="3" />
                <LuHand x="153" y="226" size={20} color="#fff" />
            </g>

            {/* Mentor's voice */}
            <rect x="420" y="100" width="60" height="38" rx="19" fill={TEAL} />
            {[12, 22, 16, 24, 12].map((h, i) => (
                <rect
                    key={i}
                    className={styles.voice}
                    style={{ animationDelay: `${i * -0.23}s` }}
                    x={432 + i * 8}
                    y={119 - h / 2}
                    width="4"
                    height={h}
                    rx="2"
                    fill="#fff"
                />
            ))}

            <rect x="180" y="330" width="184" height="46" rx="23" fill={INK} fillOpacity="0.88" />
            {CONTROLS.map(({ Icon, bg }, i) => (
                <g key={i}>
                    <circle cx={206 + i * 44} cy="353" r="17" fill={bg} />
                    <Icon x={197 + i * 44} y="344" size={18} color="#fff" />
                </g>
            ))}
        </g>

        {/* Certificate */}
        <g className={styles.chip}>
            <rect x="14" y="438" width="250" height="78" rx="22" fill="#fff" />
            <rect x="28" y="452" width="50" height="50" rx="15" fill="url(#hero-orange)" />
            <LuAward x="39" y="463" size={28} color="#fff" />
            <text x="94" y="485" fill={INK} fontSize="22" fontWeight="600">
                {certificateLabel}
            </text>
        </g>

        {/* Recorded course */}
        <g className={styles.card}>
            <rect x="300" y="394" width="328" height="150" rx="24" fill="#fff" />
            <image href={LESSON} x="318" y="412" width="104" height="80" preserveAspectRatio="xMidYMid slice" clipPath="url(#hero-lesson)" />
            <circle className={styles.play} cx="370" cy="452" r="20" fill="#fff" />
            <circle cx="370" cy="452" r="20" fill="url(#hero-orange)" />
            <path d="M365 443.5V460.5L379 452Z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            <text x="438" y="445" fill={INK} fontSize="22" fontWeight="600">
                {recordedLabel}
            </text>
            <text x="438" y="473" fill="#48605f" fontSize="19">
                {recordedNote}
            </text>
            <rect x="322" y="513" width="284" height="8" rx="4" fill="#dcebe9" />
            <rect className={styles.progress} x="322" y="513" width="284" height="8" rx="4" fill={TEAL} />
            <circle className={styles.knob} cx="322" cy="517" r="9" fill={TEAL} />
        </g>
    </svg>
);

export default HeroIllustration;
