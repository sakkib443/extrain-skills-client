import styles from "./Preloader.module.css";

const LOGO = "/images/brand/extrain-skills-logo-v6.svg";

const Preloader = ({ leaving }) => (
    <div
        className={`${styles.screen} ${leaving ? styles.leaving : ""}`}
        role="status"
        aria-label="Loading"
    >
        <div className={styles.logo}>
            <img className={styles.ghost} src={LOGO} alt="" />
            <img className={styles.fill} src={LOGO} alt="" />
        </div>
        <div className={styles.track}>
            <span className={styles.bar} />
        </div>
    </div>
);

export default Preloader;
