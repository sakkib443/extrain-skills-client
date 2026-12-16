"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import HeroBackground from "./HeroBackground";
import HeroIllustration from "./HeroIllustration";

// Three things every course has (a short word, then what it means)
const HIGHLIGHTS = [
    { big: "hero.liveBig", label: "hero.liveLabel" },
    { big: "hero.aiBig", label: "hero.aiLabel" },
    { big: "hero.projectBig", label: "hero.projectLabel" },
];

const Hero = () => {
    const { t, language } = useLanguage();
    const { getSetting } = useSettings();

    const isBn = language === "bn";

    // Text set in the admin dashboard wins over the translation files
    const text = (settingKey, key) => getSetting(settingKey, language) || t(key);

    return (
        <section className="relative isolate overflow-hidden bg-[#f7fcfb] text-[#061b1b]">
            <HeroBackground />
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid items-center gap-12 pb-12 pt-12 lg:min-h-[min(660px,calc(100svh-230px))] lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:py-10">
                    <div className="hero-rise">
                        <h1
                            className={`text-balance text-[2.25rem] font-semibold sm:text-[3.15rem] ${
                                isBn ? "leading-[1.22]" : "leading-[1.02] tracking-[-0.03em] xl:text-[3.75rem]"
                            }`}
                        >
                            {text("heroHeading1", "hero.heading1")}{" "}
                            <span className="text-[#EA580C]">{text("heroHeading2", "hero.heading2")}</span>{" "}
                            {text("heroHeadingWith", "hero.headingWith")} {text("heroAcademyName", "hero.academyName")}
                        </h1>

                        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-[#48605f] sm:text-xl sm:leading-relaxed">
                            {text("heroDescription", "hero.description")}
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
                            <Link
                                href="/events"
                                className="group inline-flex items-center gap-3 whitespace-nowrap rounded-lg bg-[#EA580C] px-7 py-4 text-lg font-semibold leading-none text-white transition-colors hover:bg-[#C2410C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#061b1b]"
                            >
                                {t("hero.joinSeminar")}
                                <LuArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                            </Link>
                        </div>
                    </div>

                    <div className="hero-rise mx-auto w-full max-w-[38.75rem]">
                        <HeroIllustration
                            liveLabel={t("hero.liveClass")}
                            recordedLabel={t("hero.recordedCourse")}
                            recordedNote={t("hero.watchAnytime")}
                            certificateLabel={t("navbar.certification")}
                        />
                    </div>
                </div>

                <dl className="flex gap-8 border-t border-[#061b1b]/12 py-8 sm:gap-20">
                    {HIGHLIGHTS.map(({ big, label }) => (
                        <div key={label} className="flex flex-col gap-x-3 sm:flex-row-reverse sm:items-baseline sm:justify-end">
                            <dt className="order-last text-base text-[#48605f] sm:order-none sm:text-lg">{t(label)}</dt>
                            <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">{t(big)}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
};

export default Hero;
