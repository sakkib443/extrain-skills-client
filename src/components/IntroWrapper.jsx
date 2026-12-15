"use client";

import { useState, useEffect } from "react";
import Preloader from "./Preloader";

// Measured from the start of the page load, so slow loads get no extra wait.
const MIN_VISIBLE_MS = 1000;
const EXIT_MS = 600;

// Stays true across client-side navigation, so the preloader only runs on a full page load.
let hasLoaded = false;

// `floating` is for fixed widgets (chat, side buttons). They render only once the
// preloader is gone, otherwise their text shows up before it.
const IntroWrapper = ({ children, floating }) => {
    const [stage, setStage] = useState(hasLoaded ? "done" : "loading");
    const [mounted, setMounted] = useState(hasLoaded);

    useEffect(() => {
        setMounted(true);
        if (hasLoaded) return;

        const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
        const leave = setTimeout(() => setStage("leaving"), wait);
        const finish = setTimeout(() => {
            hasLoaded = true;
            setStage("done");
        }, wait + EXIT_MS);

        return () => {
            clearTimeout(leave);
            clearTimeout(finish);
        };
    }, []);

    return (
        <>
            {stage !== "done" && <Preloader leaving={stage === "leaving"} />}
            {/* Page content is client-only to avoid hydration mismatches */}
            {mounted && children}
            {stage === "done" && floating}
        </>
    );
};

export default IntroWrapper;
