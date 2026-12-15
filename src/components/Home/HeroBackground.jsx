import styles from "./HeroBackground.module.css";

const TEAL = "#41bfb8";
const ORANGE = "#EA580C";

const SPARKLES = [
    { top: "9%", left: "90%", size: 26, color: ORANGE },
    { top: "80%", left: "52%", size: 20, color: TEAL },
];

// Small dots that rise from the bottom to the top
const PARTICLES = [8, 30, 50, 72, 93].map((left, i) => ({
    left: `${left}%`,
    size: 5 + (i % 3) * 2,
    color: i % 2 ? ORANGE : TEAL,
    duration: 13 + (i % 4) * 3,
    delay: i * -4,
}));

const HeroBackground = () => (
    <div aria-hidden="true" className={styles.layer}>
        <div className={`${styles.glow} ${styles.glowTeal}`} />
        <div className={`${styles.glow} ${styles.glowOrange}`} />
        <div className={`${styles.glow} ${styles.glowSoft}`} />

        {PARTICLES.map(({ left, size, color, duration, delay }) => (
            <span
                key={left}
                className={styles.particle}
                style={{ left, width: size, height: size, background: color, animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
            />
        ))}

        {SPARKLES.map(({ top, left, size, color }, i) => (
            <svg
                key={top}
                viewBox="0 0 24 24"
                className={styles.sparkle}
                style={{ top, left, width: size, height: size, animationDelay: `${i * -1.2}s` }}
                fill={color}
            >
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
            </svg>
        ))}
    </div>
);

export default HeroBackground;
