"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { motion, useInView } from 'framer-motion';
import { LuAward, LuShapes } from 'react-icons/lu';
import SectionDecor from "@/components/Home/SectionDecor";
import SectionHeading from "@/components/Home/SectionHeading";

const HomeCategory = () => {
    const { t, language } = useLanguage();
    const bengaliClass = language === "bn" ? "hind-siliguri" : "";

    const sectionRef = useRef(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.15 });

    const categories = [
        { key: 'online', href: '/courses?type=Online', img: '/images/icon4.png', color: '#41bfb8', bgColor: '#F0FDFA' },
        { key: 'recorded', href: '/courses?type=Recorded', img: '/images/icon6.png', color: '#EA580C', bgColor: '#FFF7ED' },
        { key: 'certification', href: '/certification', Icon: LuAward, color: '#10B981', bgColor: '#ECFDF5' },
    ];

    return (
        <section className="relative overflow-hidden bg-white py-10 lg:py-14">
            <SectionDecor />

            <div ref={sectionRef} className="container relative mx-auto px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    Icon={LuShapes}
                    badge={t("homeCategory.badge")}
                    title1={t("homeCategory.title1")}
                    title2={t("homeCategory.title2")}
                    subtitle={t("homeCategory.subtitle")}
                />

                {/* Categories Grid with Staggered Animation */}
                <motion.div
                    initial="hidden"
                    animate={isInView ? "visible" : "hidden"}
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: { staggerChildren: 0.08, delayChildren: 0.3 },
                        },
                    }}
                    className='grid grid-cols-3 gap-2 sm:gap-4 lg:gap-6 max-w-5xl mx-auto'
                >
                    {categories.map((cat) => (
                        <motion.div
                            key={cat.key}
                            variants={{
                                hidden: { opacity: 0, y: 40, scale: 0.9 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                    transition: {
                                        duration: 0.5,
                                        ease: [0.34, 1.56, 0.64, 1]
                                    }
                                }
                            }}
                        >
                            <Link
                                href={cat.href}
                                className="group relative bg-white border border-gray-200 rounded-md px-2 py-3 sm:p-4 lg:p-5 h-full transition-all duration-500 hover:shadow-xl hover:shadow-gray-200/50 hover:-translate-y-1 hover:border-transparent block"
                            >
                                {/* Hover Gradient Border */}
                                <div
                                    className="absolute inset-0 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                    style={{
                                        background: `linear-gradient(135deg, ${cat.color}15, transparent)`,
                                    }}
                                ></div>

                                {/* Top Accent Line */}
                                <div
                                    className="absolute top-0 left-0 w-0 group-hover:w-full h-[3px] rounded-t-md transition-all duration-500"
                                    style={{ backgroundColor: cat.color }}
                                ></div>

                                <div className='relative flex flex-col sm:flex-row items-center gap-2 sm:gap-3 lg:gap-4 text-center sm:text-left'>
                                    {/* Icon Container */}
                                    <div
                                        className='w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-md flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg shrink-0'
                                        style={{ backgroundColor: cat.bgColor }}
                                    >
                                        {cat.Icon ? (
                                            <cat.Icon className='w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 transition-transform duration-300 group-hover:scale-110' style={{ color: cat.color }} />
                                        ) : (
                                            <Image
                                                src={cat.img}
                                                alt=""
                                                width={32}
                                                height={32}
                                                className='w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 object-contain transition-transform duration-300 group-hover:scale-110'
                                            />
                                        )}
                                    </div>

                                    {/* Text Content */}
                                    <div className='sm:flex-1 min-w-0 w-full'>
                                        <h3 className={`font-semibold text-gray-800 outfit-semibold text-[0.8rem] leading-tight sm:text-sm lg:text-base sm:truncate group-hover:text-gray-900 transition-colors ${bengaliClass}`}>
                                            {t(`homeCategory.${cat.key}.title`)}
                                        </h3>
                                        <p className={`work hidden sm:block text-xs lg:text-sm text-gray-500 truncate group-hover:text-gray-600 transition-colors ${bengaliClass}`}>
                                            {t(`homeCategory.${cat.key}.subtitle`)}
                                        </p>
                                    </div>

                                    {/* Arrow Icon */}
                                    <div className='hidden sm:flex w-8 h-8 rounded-full items-center justify-center bg-gray-50 group-hover:bg-gray-100 transition-all duration-300 shrink-0'>
                                        <svg
                                            className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transform group-hover:translate-x-0.5 transition-all duration-300"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>

                                {/* Course Count Badge */}
                                <div className='mt-3 pt-3 border-t border-gray-50 hidden sm:flex items-center justify-between'>
                                    <span className={`text-xs text-gray-400 work ${bengaliClass}`}>{t(`homeCategory.${cat.key}.action`)}</span>
                                    <span
                                        className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors duration-300 ${bengaliClass}`}
                                        style={{
                                            backgroundColor: `${cat.color}15`,
                                            color: cat.color
                                        }}
                                    >
                                        {t("homeCategory.viewAll")}
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default HomeCategory;

