"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BiCategory, BiMenu, BiX } from "react-icons/bi";
import { LuBookOpenCheck, LuChevronDown, LuLogOut, LuLayoutDashboard } from "react-icons/lu";
import { HiOutlineSparkles, HiOutlineUserCircle } from "react-icons/hi2";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const [isSticky, setIsSticky] = useState(false);
  const holderRef = useRef(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const pathname = usePathname();
  const router = useRouter();
  const { t, language } = useLanguage();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setTimeout(() => setUser(JSON.parse(storedUser)), 0);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    closeMobileMenu();
    router.replace("/login");
  };

  useEffect(() => {
    const handleScroll = () => {
      const top = holderRef.current?.offsetTop ?? 0;
      // Scrolls away with the page first, then glides in; goes back only at the very top.
      setIsSticky((fixed) => window.scrollY > (fixed ? top : top + 180));
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const courseTypes = [
    { key: "Online", label: t("navbar.onlineCourse") },
    // Offline courses are hidden for now: { key: "Offline", label: t("navbar.offlineCourse") },
    { key: "Recorded", label: t("navbar.recordedCourse") },
  ];

  const handleCourseTypeClick = (courseType) => {
    closeMobileMenu();
    router.push(`/courses?type=${courseType}`);
  };

  const menu = [
    { href: "/", label: t("navbar.home") },
    { href: "/courses", label: t("navbar.courses") },
    { href: "/earn-with-ai-video-editing", label: t("navbar.aiVideoEditing") },

    // Success Story page is hidden for now: { href: "/success-story", label: t("navbar.successHistory") },
    { href: "/mentors", label: t("navbar.mentors") },
    // { href: "/blogs", label: t("navbar.blogs") },
    { href: "/about", label: t("navbar.about") },

    { href: "/contact", label: t("navbar.contact") },
  ];

  // Apply Bengali font class when language is Bengali
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  return (
    <>
      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 xl:hidden transition-opacity duration-300 cursor-pointer ${isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
        onClick={closeMobileMenu}
      />

      {/* Mobile Menu Panel */}
      <div
        className={`fixed xl:hidden top-0 left-0 w-[80%] max-w-[320px] h-screen overflow-y-auto bg-gradient-to-b from-white to-gray-50 z-50 transform transition-transform duration-500 ease-out ${isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
      >
        {/* Mobile Menu Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <Link href="/" onClick={closeMobileMenu}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="w-44 cursor-pointer" src="/images/brand/extrain-skills-logo-v6.svg" alt="Extrain Skills" />
          </Link>
          <button
            onClick={closeMobileMenu}
            className="w-10 h-10 flex items-center justify-center rounded-md bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <BiX className="text-2xl text-gray-600" />
          </button>
        </div>

        {/* Mobile Menu Content */}
        <div className="p-5 flex flex-col h-[calc(100%-80px)]">
          {/* Language Switcher for Mobile */}
          <div className="mb-4 pb-4 border-b border-gray-100">
            <LanguageSwitcher variant="compact" />
          </div>

          <nav className="flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {menu.map(({ href, label }, index) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={closeMobileMenu}
                    className={`group flex items-center justify-between px-4 py-3.5 rounded-md transition-all duration-300 cursor-pointer ${pathname === href
                      ? "bg-gradient-to-r from-[#41bfb8]/20 to-[#41bfb8]/5 text-[#0f766e] border-l-4  cursor-pointer border-[#41bfb8]"
                      : "hover:bg-gray-100 text-gray-700 border-l-4 border-transparent hover:border-gray-200 cursor-pointer"
                      }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <span className={`font-medium text-[15px] ${bengaliClass}`}>{label}</span>
                    {pathname === href && (
                      <span className="w-2 h-2 rounded-full bg-[#41bfb8]"></span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Mobile CTA Button / User Profile */}
          <div className="mt-6 space-y-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#41bfb8]">
                    {user.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#41bfb8] to-[#EA580C] flex items-center justify-center text-white font-bold">
                        {(user.name || user.gmail || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{user.name || user.gmail?.split('@')[0]}</p>
                    <p className={`text-[11px] text-gray-500 truncate ${bengaliClass}`}>
                      {user.role === 'admin' ? t("navbar.administrator") : (user.role || t("navbar.studentAccount"))}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={user.role === 'admin' ? "/dashboard/admin" : user.role === 'mentor' ? "/dashboard/mentor" : "/dashboard/user"}
                    onClick={closeMobileMenu}
                    className="flex flex-col items-center justify-center gap-2 py-4 rounded-xl border border-gray-100 bg-white hover:bg-gray-50 transition-colors group"
                  >
                    <LuLayoutDashboard className="text-xl text-[#41bfb8] group-hover:scale-110 transition-transform" />
                    <span className={`text-xs font-bold text-gray-600 ${bengaliClass}`}>{t("navbar.dashboard")}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex flex-col items-center justify-center gap-2 py-4 rounded-xl border border-red-100 bg-red-50/30 hover:bg-red-50 transition-colors group"
                  >
                    <LuLogOut className="text-xl text-red-500 group-hover:scale-110 transition-transform" />
                    <span className={`text-xs font-bold text-red-600 ${bengaliClass}`}>{t("navbar.logout")}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link href={`/login?redirect=${encodeURIComponent(pathname)}`} onClick={closeMobileMenu} className={`flex items-center justify-center gap-2 py-4 rounded-xl border border-gray-100 bg-white text-[15px] font-bold text-gray-700 hover:bg-gray-50 transition-colors ${bengaliClass}`}>
                  <HiOutlineUserCircle className="text-xl" />
                  {t("navbar.signIn")}
                </Link>
                <Link href={`/register?redirect=${encodeURIComponent(pathname)}`} onClick={closeMobileMenu} className={`block text-center py-4 rounded-xl bg-[#41bfb8] text-white text-[15px] font-bold shadow-lg shadow-teal-100 ${bengaliClass}`}>
                  {t("navbar.getStarted")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div ref={holderRef} className={styles.holder}>
      <nav className={`${styles.bar} ${isSticky ? styles.fixed : ""}`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex justify-between items-center ${styles.row}`}>
            {/* Logo Section */}
            <div className="flex items-center gap-6 lg:gap-10">
              <Link href="/" className="relative group flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={styles.logo}
                  src="/images/brand/extrain-skills-logo-v6.svg"
                  alt="Extrain Skills"
                />
              </Link>
            </div>

            {/* Navigation Links - Desktop */}
            <div className="hidden items-center gap-5 xl:flex 2xl:gap-7">
              <div className="group relative">
                <button
                  type="button"
                  aria-haspopup="true"
                  className="flex items-center gap-2 whitespace-nowrap rounded-lg border-[1.5px] border-[#41bfb8] px-4 py-2.5 text-base font-semibold leading-none text-[#0f766e] transition-colors hover:bg-[#e9f8f7] group-focus-within:bg-[#e9f8f7]"
                >
                  <BiCategory aria-hidden="true" className="text-xl" />
                  {t("navbar.category")}
                  <LuChevronDown aria-hidden="true" className="text-sm transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="invisible absolute left-0 top-full z-50 pt-3 opacity-0 transition-opacity duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="w-56 rounded-xl bg-white p-2 shadow-[0_16px_48px_rgba(6,27,27,0.16)]">
                    {courseTypes.map((type) => (
                      <button
                        key={type.key}
                        type="button"
                        onClick={() => handleCourseTypeClick(type.key)}
                        className="w-full rounded-lg px-4 py-3 text-left text-base font-medium text-[#33494a] transition-colors hover:bg-[#eef5f5] hover:text-[#061b1b]"
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {menu.map(({ href, label }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap py-2 text-base font-medium transition-colors ${
                      active ? "text-[#EA580C]" : "text-[#33494a] hover:text-[#061b1b]"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>

            {/* CTA Button & Mobile Toggle */}
            <div className="flex items-center gap-3">
              {/* Language Switcher - Desktop */}
              <div className="hidden xl:block">
                <LanguageSwitcher />
              </div>

              {/* Login / User Profile - Desktop */}
              {user ? (
                <div className="hidden xl:block relative group">
                  <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-gray-100 hover:border-gray-200 bg-white hover:bg-gray-50 transition-all duration-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#41bfb8] shadow-sm">
                      {user.image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={user.image} alt={user.firstName || user.name || "User"} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#41bfb8] to-[#EA580C] flex items-center justify-center text-white font-bold text-sm">
                          {(user.firstName || user.name || user.email || "U").charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="text-left hidden xl:block">
                      <p className="text-sm font-semibold text-gray-800 leading-tight max-w-[120px] truncate">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.name || user.email?.split('@')[0])}
                      </p>
                      <p className={`text-[11px] text-gray-400 capitalize ${bengaliClass}`}>{user.role || 'student'}</p>
                    </div>
                    <LuChevronDown className="text-gray-400 group-hover:rotate-180 transition-transform duration-300 hidden xl:block" />
                  </button>

                  {/* User Dropdown */}
                  <div className="absolute top-full mt-2 right-0 w-56 bg-white rounded-xl shadow-xl shadow-gray-200/50 border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 translate-y-2 transition-all duration-300 z-50 overflow-hidden">
                    <div className="p-3 border-b border-gray-100">
                      <p className="text-sm font-bold text-gray-800">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.name || 'User')}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    <div className="p-2">
                      <Link
                        href={user.role === 'admin' || user.role === 'superAdmin' || user.role === 'trainingManager' ? "/dashboard/admin" : user.role === 'mentor' ? "/dashboard/mentor" : "/dashboard/user"}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <LuLayoutDashboard className="text-[#41bfb8]" />
                        <span className={`text-sm font-medium text-gray-700 ${bengaliClass}`}>{t("navbar.dashboard")}</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <LuLogOut className="text-red-500" />
                        <span className={`text-sm font-medium text-red-600 ${bengaliClass}`}>{t("navbar.logout")}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  href={`/login?redirect=${encodeURIComponent(pathname)}`}
                  className="hidden whitespace-nowrap rounded-lg bg-[#061b1b] px-6 py-3 text-base font-semibold leading-none text-white transition-colors hover:bg-[#0b3a38] xl:block"
                >
                  {t("navbar.signIn")}
                </Link>
              )}


              {/* Mobile Menu Toggle */}
              <button
                aria-label="Menu"
                className="xl:hidden relative w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-lg bg-[#eef5f5] hover:bg-[#e1eeed] transition-colors duration-300"
                onClick={toggleMobileMenu}
              >
                <div className="relative w-4 h-3 sm:w-5 sm:h-4 flex flex-col justify-between">
                  <span
                    className={`w-full h-0.5 bg-gray-600 rounded-full transition-all duration-300 origin-center ${isMobileMenuOpen ? "rotate-45 translate-y-[5px] sm:translate-y-[7px]" : ""
                      }`}
                  ></span>
                  <span
                    className={`w-full h-0.5 bg-gray-600 rounded-full transition-all duration-300 ${isMobileMenuOpen ? "opacity-0 scale-x-0" : ""
                      }`}
                  ></span>
                  <span
                    className={`w-full h-0.5 bg-gray-600 rounded-full transition-all duration-300 origin-center ${isMobileMenuOpen ? "-rotate-45 -translate-y-[5px] sm:-translate-y-[7px]" : ""
                      }`}
                  ></span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </nav>
      </div>
    </>
  );
};

export default Navbar;
