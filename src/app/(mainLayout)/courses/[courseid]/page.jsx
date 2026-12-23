/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { fetchCoursesData } from "@/redux/CourseSlice";
import { fetchMentorsData } from "@/redux/mentorSlice";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaStar, FaWhatsapp, FaUsers, FaGraduationCap, FaArrowRight,
  FaLinkedin, FaFacebook, FaCheckCircle, FaStarHalfAlt
} from "react-icons/fa";
import {
  MdOutlineMenuBook, MdWorkOutline, MdVerified,
  MdPlayCircleOutline, MdOutlineQuiz, MdOutlineAssignment
} from "react-icons/md";
import {
  LuBookOpen, LuTrophy, LuUsers, LuClock, LuVideo,
  LuLayoutGrid, LuTarget, LuFileText, LuMonitor, LuLock, LuUnlock, LuInfinity
} from "react-icons/lu";
import { RiLiveLine, RiComputerLine, RiTranslate2 } from "react-icons/ri";
import {
  FiChevronDown, FiChevronUp, FiVideo, FiFileText, FiPlay, FiLock,
  FiCheck, FiShoppingCart, FiLoader
} from "react-icons/fi";

import CourseCard from "@/components/sheard/CourseCard";
import CourseHero from "@/components/coursepage/CourseHero";
import CourseRoadmap from "@/components/coursepage/CourseRoadmap";
import { fetchCategories } from "@/redux/categorySlice";
import { priceLabel, toNumber } from "@/lib/coursePrice";
import { durationText, isRecorded } from "@/lib/courseFormat";
import { checkoutHref, courseHref, findCourse } from "@/lib/courseLink";
import ShareCourse from "@/components/coursepage/ShareCourse";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

const SingleCourse = () => {
  const params = useParams();
  const courseId = params.courseid;
  const dispatch = useDispatch();
  const router = useRouter();
  const { t, language } = useLanguage();
  const bengaliClass = language === "bn" ? "hind-siliguri" : "";

  const { courses = [] } = useSelector((state) => state.courses || {});
  const { mentors = [] } = useSelector((state) => state.mentors || {});
  const { items: categories = [] } = useSelector((state) => state.categories || {});
  const [activeTab, setActiveTab] = useState("overview");
  const [course, setCourse] = useState(null);
  const [instructor, setInstructor] = useState(null);
  const [popularCourses, setPopularCourses] = useState([]);
  const { settings } = useSettings();

  // ── Curriculum State (new) ────────────────────────────────
  const [modules, setModules] = useState([]);
  const [moduleLessons, setModuleLessons] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);

  // ── Enrollment State ──────────────────────────────────────
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('bkash');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const rawWhatsappNumber = '8801711946614';
  const whatsappNumber = rawWhatsappNumber.replace(/[^0-9]/g, '');

  useEffect(() => {
    dispatch(fetchCoursesData());
    dispatch(fetchMentorsData());
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (courses && courses.length > 0) {
      const foundCourse = findCourse(courses, courseId);
      setTimeout(() => {
        setCourse(foundCourse);
        setPopularCourses(courses.filter((c) => c._id !== foundCourse?._id).slice(0, 3));

        if (foundCourse && mentors.length > 0) {
          const foundMentor = mentors.find(m => m._id === foundCourse.mentor || m.id === foundCourse.mentor);
          setInstructor(foundMentor);
        }
      }, 0);
    }
  }, [courses, mentors, courseId]);

  useEffect(() => {
    if (course && mentors.length > 0 && !instructor) {
      const foundMentor = mentors.find(m => m._id === course.mentor || m.id === course.mentor);
      setInstructor(foundMentor);
    }
  }, [course, mentors, instructor]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [courseId]);

  // An old link with the course number moves to the address with the course name
  useEffect(() => {
    if (course?.slug && decodeURIComponent(String(courseId)) !== course.slug) router.replace(courseHref(course));
  }, [course, courseId, router]);

  // ── Fetch Curriculum (Modules + Lessons) ───────────────────
  useEffect(() => {
    if (!course?._id) return;

    const fetchCurriculum = async () => {
      setLoadingCurriculum(true);
      try {
        const modRes = await fetch(`${API}/modules/course/${course._id}`);
        const modData = await modRes.json();
        const mods = modData.data || [];
        setModules(mods);

        // Fetch lessons for all modules in parallel
        const lessonPromises = mods.map(async (mod) => {
          const lesRes = await fetch(`${API}/lessons/module/${mod._id}`, { headers: localStorage.getItem("token") ? { Authorization: `Bearer ${localStorage.getItem("token")}` } : {} });
          const lesData = await lesRes.json();
          return { moduleId: mod._id, lessons: lesData.data || [] };
        });
        const lessonResults = await Promise.all(lessonPromises);
        const lessonsMap = {};
        lessonResults.forEach(r => { lessonsMap[r.moduleId] = r.lessons; });
        setModuleLessons(lessonsMap);
      } catch (err) {
        console.error('Failed to fetch curriculum:', err);
      } finally {
        setLoadingCurriculum(false);
      }
    };
    fetchCurriculum();
  }, [course?._id]);

  // ── Check Enrollment ───────────────────────────────────────
  useEffect(() => {
    if (!course?._id) return;
    const checkEnrollment = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch(`${API}/enrollments/check-access/${course._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success && data.data?.hasAccess) {
          setIsEnrolled(true);
        }
      } catch { }
    };
    checkEnrollment();
  }, [course?._id]);

  // ── Toggle Module Accordion ────────────────────────────────
  const toggleModule = (moduleId) => {
    setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
  };

  // ── Lesson Type Info ──────────────────────────────────────
  const getLessonIcon = (type) => {
    switch (type) {
      case 'video': return <FiVideo className="text-blue-500" size={14} />;
      case 'text': return <FiFileText className="text-green-500" size={14} />;
      case 'quiz': return <MdOutlineQuiz className="text-purple-500" size={14} />;
      case 'assignment': return <MdOutlineAssignment className="text-orange-500" size={14} />;
      default: return <FiPlay className="text-slate-400" size={14} />;
    }
  };

  // ── Handle Enrollment ──────────────────────────────────────
  const handleEnroll = () => {
    const token = localStorage.getItem('token');
    const feeNum = toNumber(priceLabel(course));
    if (!token) {
      // A free course is joined right here, so signing in brings the visitor back to this page
      const back = feeNum ? checkoutHref(course) : courseHref(course);
      router.push(`/login?redirect=${encodeURIComponent(back)}`);
      return;
    }
    // Check if free course
    if (!feeNum || feeNum === 0) {
      handleFreeEnroll();
    } else {
      router.push(checkoutHref(course));
    }
  };

  const handleFreeEnroll = async () => {
    setEnrolling(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/payment/free/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ courseId: course._id }),
      });
      const data = await res.json();
      if (data.success) {
        setIsEnrolled(true);
        const page = new URLSearchParams({ course: course.title, free: '1', id: course._id, type: course.type || '' });
        router.push(`/checkout/success?${page}`);
      } else if (/already enrolled/i.test(data.message || '')) {
        setIsEnrolled(true);
        router.push(`/learn/${course._id}`);
      } else {
        alert(data.message || 'Enrollment failed');
      }
    } catch { alert('Network error'); }
    finally { setEnrolling(false); }
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    const token = localStorage.getItem('token');
    const feeNum = toNumber(priceLabel(course));

    try {
      if (paymentMethod === 'bkash') {
        const res = await fetch(`${API}/payment/bkash/initiate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ courseId: course._id, amount: feeNum }),
        });
        const data = await res.json();
        if (data.success && data.data) {
          if (data.data.isDemo) {
            // Demo mode — auto complete
            const execRes = await fetch(`${API}/payment/bkash/demo-complete`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ paymentID: data.data.paymentID, courseId: course._id, amount: feeNum }),
            });
            const execData = await execRes.json();
            if (execData.success) {
              setIsEnrolled(true);
              setShowPaymentModal(false);
              alert('🎉 Payment successful! Course access activated.');
            } else {
              alert(execData.message || 'Payment failed');
            }
          } else if (data.data.bkashURL) {
            window.location.href = data.data.bkashURL;
          }
        } else {
          alert(data.message || 'Payment initiation failed');
        }
      } else if (paymentMethod === 'sslcommerz') {
        const res = await fetch(`${API}/payment/sslcommerz/init`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          // The course opens only after SSLCommerz confirms the money; cancelling brings them back here
          body: JSON.stringify({ courseId: course._id, courseName: course.title, returnPath: window.location.pathname }),
        });
        const data = await res.json();
        if (data.success && data.data?.GatewayPageURL) {
          window.location.href = data.data.GatewayPageURL;
          return;
        }
        alert(data.message || 'Payment could not be started. Please try again.');
      } else if (paymentMethod === 'manual') {
        // Redirect to manual payment page
        setShowPaymentModal(false);
        router.push(`/dashboard/user/payments/manual?courseId=${course._id}&amount=${feeNum}&courseName=${encodeURIComponent(course.title)}`);
      }
    } catch (err) {
      alert('Payment failed. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  // ── Calculate curriculum stats ─────────────────────────────
  const totalLessons = Object.values(moduleLessons).flat().length;
  const totalDuration = Object.values(moduleLessons).flat().reduce((acc, l) => acc + (l.videoDuration || 0), 0);

  const renderIcon = (iconName) => {
    const iconClass = "text-xl";
    switch (iconName) {
      case "RiLiveLine": return <RiLiveLine className={iconClass} />;
      case "LuVideo": return <LuVideo className={iconClass} />;
      case "LuMonitor": return <LuMonitor className={iconClass} />;
      case "LuFileText": return <LuFileText className={iconClass} />;
      case "MdOutlineAssignment": return <MdOutlineAssignment className={iconClass} />;
      case "MdOutlineQuiz": return <MdOutlineQuiz className={iconClass} />;
      default: return <FaCheckCircle className={iconClass} />;
    }
  };

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-teal-100 border-t-teal-500 rounded-full animate-spin"></div>
          <p className={`mt-4 text-gray-500 font-medium outfit text-center ${bengaliClass}`}>{t("courseDetails.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFEFF]">
      <CourseHero
        course={course}
        instructor={instructor}
        categoryName={categories.find((c) => c._id === course.category)?.name}
        isEnrolled={isEnrolled}
        enrolling={enrolling}
        onEnroll={handleEnroll}
        bn={language === "bn"}
      />

      {/* Main Content & Sticky Sidebar */}
      <section className="container relative mx-auto px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            {/* Modern Tab System */}
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              <div className="flex border-b border-gray-100 bg-gray-50/50 p-2">
                {[
                  { id: "overview", label: t("courseDetails.courseOverview"), icon: LuLayoutGrid },
                  { id: "curriculum", label: t("courseDetails.curriculum"), icon: MdOutlineMenuBook },
                  { id: "instructor", label: t("courseDetails.instructor"), icon: LuUsers },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold outfit transition-all relative rounded-md ${bengaliClass} ${activeTab === tab.id
                      ? "text-teal-600 bg-white"
                      : "text-gray-500 hover:text-gray-800"
                      }`}
                  >
                    <tab.icon className={`text-lg transition-transform ${activeTab === tab.id ? "scale-110" : ""}`} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(" ")[1] || tab.label}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 border-2 border-teal-500/10 rounded-md pointer-events-none"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-5 lg:p-8">
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-9"
                    >
                      {course.roadmap?.length > 0 && <CourseRoadmap steps={course.roadmap} bn={language === "bn"} general={isRecorded(course)} />}

                      <div className="space-y-3">
                        <h2 className={`text-xl font-bold outfit text-gray-900 flex items-center gap-2.5 ${bengaliClass}`}>
                          <span className="w-1 h-5 bg-teal-500 rounded-sm"></span>
                          {t("courseDetails.courseDetails")}
                        </h2>
                        <p className="text-gray-600 work text-[15px] leading-7">
                          {course.details}
                        </p>
                      </div>

                      {/* What a student walks away with, for recorded courses */}
                      {isRecorded(course) && course.curriculum?.length > 0 && (
                        <div className="space-y-3">
                          <h3 className={`text-xl font-bold outfit text-gray-900 flex items-center gap-2.5 ${bengaliClass}`}>
                            <span className="w-1 h-5 bg-teal-500 rounded-sm"></span>
                            {language === "bn" ? "যা যা শিখবেন" : "What you will learn"}
                          </h3>
                          <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 md:grid-cols-2">
                            {course.curriculum.map((item) => (
                              <li key={item} className={`flex items-start gap-2.5 text-[15px] text-gray-700 ${bengaliClass}`}>
                                <MdVerified className="mt-0.5 shrink-0 text-lg text-[#0b7f79]" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* What you will learn grid */}
                      <div className="space-y-4">
                        <h3 className={`text-xl font-bold outfit text-gray-900 flex items-center gap-2.5 ${bengaliClass}`}>
                          <span className="w-1 h-5 bg-amber-500 rounded-sm"></span>
                          {isRecorded(course) ? (language === "bn" ? "কোর্সে যা পাচ্ছেন" : "What is in the course") : t("courseDetails.coreValue")}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {course.courseIncludes?.map((item, idx) => (
                            <div key={idx} className="group flex items-center gap-3 p-3.5 bg-white border border-gray-200 rounded-md hover:border-teal-300 transition-colors">
                              <div className="w-10 h-10 shrink-0 rounded-md bg-teal-50 flex items-center justify-center text-teal-600 text-xl">
                                {renderIcon(item.icon)}
                              </div>
                              <h4 className={`text-sm font-semibold outfit text-gray-900 ${isRecorded(course) ? "" : "truncate"}`}>{item.text}</h4>
                              {!isRecorded(course) && <p className="text-gray-500 text-sm work">Professional guidance and real-world tools provided for your success.</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ═══ CURRICULUM TAB (UPDATED with Accordion) ═══ */}
                  {activeTab === "curriculum" && (
                    <motion.div
                      key="curriculum"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className={`text-xl font-bold outfit text-gray-900 flex items-center gap-2.5 ${bengaliClass}`}>
                          <span className="w-1 h-5 bg-teal-500 rounded-sm"></span>
                          {t("courseDetails.learningModules")}
                        </h2>
                        {modules.length > 0 && (
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><MdOutlineMenuBook /> {modules.length} Modules</span>
                            <span className="flex items-center gap-1"><FiVideo /> {totalLessons} Lessons</span>
                            {totalDuration > 0 && (
                              <span className="flex items-center gap-1"><LuClock /> {Math.round(totalDuration / 3600)}h {Math.round((totalDuration % 3600) / 60)}m</span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Dynamic Curriculum Accordion */}
                      {loadingCurriculum ? (
                        <div className="py-12 text-center">
                          <FiLoader className="animate-spin text-teal-500 mx-auto mb-3" size={30} />
                          <p className="text-gray-500">Loading curriculum...</p>
                        </div>
                      ) : modules.length > 0 ? (
                        <div className="space-y-3">
                          {modules.map((mod, idx) => {
                            const lessons = moduleLessons[mod._id] || [];
                            const isExpanded = expandedModules[mod._id];
                            const moduleDuration = lessons.reduce((acc, l) => acc + (l.videoDuration || 0), 0);

                            return (
                              <div key={mod._id} className="bg-white border border-gray-200 rounded-md overflow-hidden">
                                {/* Module Header */}
                                <button
                                  onClick={() => toggleModule(mod._id)}
                                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50/60 transition-colors text-left"
                                >
                                  <div className="w-8 h-8 rounded-md bg-teal-50 flex items-center justify-center text-teal-700 text-xs font-bold outfit flex-shrink-0">
                                    {String(idx + 1).padStart(2, '0')}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-[15px] font-semibold text-gray-800 outfit">{mod.title}</h3>
                                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                      <span>{lessons.length} lessons</span>
                                      {moduleDuration > 0 && <span>{Math.round(moduleDuration / 60)} min</span>}
                                    </div>
                                  </div>
                                  {isExpanded ? <FiChevronUp className="text-gray-400" /> : <FiChevronDown className="text-gray-400" />}
                                </button>

                                {/* Lessons (Expanded) */}
                                <AnimatePresence>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="border-t border-gray-50 overflow-hidden"
                                    >
                                      <div className="divide-y divide-gray-50">
                                        {lessons.map((lesson, lesIdx) => (
                                          <div key={lesson._id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50/60 transition-colors group">
                                            {/* Icon */}
                                            <div className="w-7 h-7 rounded-md bg-gray-50 flex items-center justify-center flex-shrink-0">
                                              {getLessonIcon(lesson.type)}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                              <p className="text-sm text-gray-700 truncate">{lesson.title}</p>
                                              <div className="flex items-center gap-2 mt-0.5">
                                                {lesson.videoDuration && (
                                                  <span className="text-[11px] text-gray-400">{Math.round(lesson.videoDuration / 60)} min</span>
                                                )}
                                              </div>
                                            </div>

                                            {/* Status */}
                                            <div className="flex items-center gap-2">
                                              {lesson.isFree ? (
                                                <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">FREE</span>
                                              ) : !isEnrolled ? (
                                                <FiLock className="text-gray-300" size={14} />
                                              ) : null}

                                              {(lesson.isFree || isEnrolled) && lesson.type === 'video' && (
                                                <Link
                                                  href={isEnrolled ? `/learn/${course._id}?lesson=${lesson._id}` : '#'}
                                                  className="p-1.5 text-teal-500 hover:bg-teal-50 rounded-md transition opacity-0 group-hover:opacity-100"
                                                >
                                                  <FiPlay size={14} />
                                                </Link>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* Fallback to old curriculum array */
                        <div className="space-y-4">
                          {course.curriculum?.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3.5 bg-[#F9FBFC] border border-gray-200 rounded-md group">
                              <div className="flex items-center gap-4">
                                <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center text-teal-600 text-xs font-bold outfit border border-teal-100">
                                  {String(idx + 1).padStart(2, '0')}
                                </div>
                                <span className="text-[15px] font-semibold text-gray-800 work">{item}</span>
                              </div>
                              <MdPlayCircleOutline className="text-gray-300 group-hover:text-teal-500 text-2xl transition-colors cursor-pointer" />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Software Stack */}
                      <div className="space-y-3">
                        <h2 className={`text-xl font-bold outfit text-gray-900 flex items-center gap-2.5 ${bengaliClass}`}>
                          <span className="w-1 h-5 bg-amber-500 rounded-sm"></span>
                          {t("courseDetails.industryTools")}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          {(Array.isArray(course.softwareYoullLearn) ? course.softwareYoullLearn : course.softwareYoullLearn?.split(",") || []).map((tech, idx) => (
                            <span key={idx} className="px-4 py-2 bg-white border border-gray-200 rounded-md text-gray-700 font-semibold work text-sm hover:border-teal-400 hover:text-teal-600 transition-all cursor-default">
                              {tech.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "instructor" && (
                    <motion.div
                      key="instructor"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      {instructor ? (
                        <div className="space-y-12">
                          <div className="flex flex-col md:flex-row gap-8 items-start">
                            <div className="relative group">
                              <div className="absolute -inset-2 bg-gradient-to-tr from-teal-500 to-amber-500 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition-opacity"></div>
                              <div className="relative w-48 h-48 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl">
                                <img src={instructor.image} alt={instructor.name} className="w-full h-full object-cover transform transition-transform group-hover:scale-105" />
                              </div>
                            </div>
                            <div className="flex-1 space-y-4">
                              <div className="flex items-center gap-3">
                                <h3 className="text-4xl font-extrabold outfit text-gray-900">{instructor.name}</h3>
                                <MdVerified className="text-blue-500 text-2xl" />
                              </div>
                              <p className="text-teal-600 font-bold work text-xl">{instructor.designation} • {instructor.subject}</p>
                              <div className="flex gap-4">
                                <div className={`flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl ${bengaliClass}`}>
                                  <FaStar className="text-amber-400" />
                                  <span className="font-bold outfit">4.9/5 {t("courseDetails.ratings")}</span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl">
                                  <FaGraduationCap className="text-teal-500" />
                                  <span className="font-bold outfit">{instructor.training_experience?.years}+ Years Exp.</span>
                                </div>
                              </div>
                              <p className="text-gray-500 work leading-relaxed max-w-2xl">
                                {instructor.details}
                              </p>
                              <div className="flex gap-4 pt-4">
                                <a href={`https://wa.me/88${instructor.phone}`} target="_blank" className="p-3 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-colors shadow-lg shadow-green-100">
                                  <FaWhatsapp className="text-xl" />
                                </a>
                                <button className="p-3 bg-[#0A66C2] text-white rounded-2xl hover:opacity-90 transition-all">
                                  <FaLinkedin className="text-xl" />
                                </button>
                                <button className="p-3 bg-[#1877F2] text-white rounded-2xl hover:opacity-90 transition-all">
                                  <FaFacebook className="text-xl" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Experience Sections */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="p-8 bg-[#F8FAFB] rounded-[2.5rem] border border-gray-100">
                              <h4 className={`text-xl font-bold outfit text-gray-900 mb-6 flex items-center gap-2 ${bengaliClass}`}>
                                <LuTrophy className="text-amber-500" />
                                {t("courseDetails.certifications")}
                              </h4>
                              <ul className="space-y-4">
                                {instructor.education_qualification?.map((item, idx) => (
                                  <li key={idx} className="flex gap-3 text-sm font-medium text-gray-600 work">
                                    <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mt-1.5 flex-shrink-0"></div>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="p-8 bg-[#F8FAFB] rounded-[2.5rem] border border-gray-100">
                              <h4 className={`text-xl font-bold outfit text-gray-900 mb-6 flex items-center gap-2 ${bengaliClass}`}>
                                <MdWorkOutline className="text-teal-500" />
                                {t("courseDetails.workHistory")}
                              </h4>
                              <ul className="space-y-4">
                                {instructor.work_experience?.slice(0, 5).map((item, idx) => (
                                  <li key={idx} className="flex gap-3 text-sm font-medium text-gray-600 work">
                                    <div className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1.5 flex-shrink-0"></div>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
                          <LuUsers className="mx-auto text-6xl text-gray-300 mb-4" />
                          <h4 className={`text-2xl font-bold text-gray-700 outfit ${bengaliClass}`}>{t("courseDetails.mentorNotAssigned")}</h4>
                          <p className={`text-gray-500 work ${bengaliClass}`}>{t("courseDetails.checkBack")}</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Sticky Sidebar Right */}
          <div className="lg:col-span-4 sticky top-28 space-y-8">
            {/* Main Pricing Card */}
            <div className="hidden lg:block bg-white rounded-md shadow-xl border border-gray-200 overflow-hidden">
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-end gap-3">
                  <span className="text-4xl font-extrabold text-[#EA580C] outfit leading-none">{course.offerPrice || course.fee}</span>
                  {course.offerPrice && course.offerPrice !== course.fee && (
                    <>
                      <span className="text-lg font-semibold text-gray-400 line-through">{course.fee}</span>
                      <span className="rounded-md bg-[#FFF3E8] px-2 py-1 text-xs font-bold text-[#C2410C]">{language === "bn" ? "অফার চলছে" : "Offer running"}</span>
                    </>
                  )}
                </div>

                <div>
                  {isEnrolled ? (
                    <Link
                      href={`/learn/${course._id}`}
                      className={`w-full py-4 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold rounded-md shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-3 ${bengaliClass}`}
                    >
                      <FiPlay /> Continue Learning
                      <FaArrowRight className="text-sm" />
                    </Link>
                  ) : (
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className={`w-full py-4 bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold rounded-md shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-3 ${bengaliClass}`}
                    >
                      {enrolling ? <FiLoader className="animate-spin" /> : <FiShoppingCart />}
                      {toNumber(priceLabel(course)) ? t("courseDetails.enrollCourse") : (language === "bn" ? "ফ্রিতে এনরোল করুন" : "Enroll for Free")}
                      <FaArrowRight className="text-sm" />
                    </button>
                  )}
                </div>

                <div className="space-y-6 pt-4 border-t border-gray-50">
                  <h5 className={`font-bold outfit text-gray-900 ${bengaliClass}`}>{t("courseDetails.whatIncluded")}</h5>
                  <ul className="space-y-4">
                    <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                      <LuMonitor className="text-[#0b7f79] text-lg" />
                      {totalLessons || course.lectures}{isRecorded(course) ? "" : "+"} {t("courseDetails.videoLessons")}
                    </li>
                    {Number(course.totalProject) > 0 && (
                      <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                        <LuTarget className="text-[#0b7f79] text-lg" />
                        {course.totalProject}+ {t("courseDetails.projects")}
                      </li>
                    )}
                    {isRecorded(course) ? (
                      <>
                        {Number(course.totalDurationMinutes) > 0 && (
                          <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                            <LuClock className="text-[#0b7f79] text-lg" />
                            {language === "bn" ? "মোট" : "Total"} {durationText(course.totalDurationMinutes, language === "bn")}
                          </li>
                        )}
                        <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                          <LuInfinity className="text-[#0b7f79] text-lg" />
                          {language === "bn" ? "যেকোনো সময়, নিজের গতিতে দেখুন" : "Watch any time, at your own pace"}
                        </li>
                      </>
                    ) : (
                      <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                        <LuClock className="text-[#0b7f79] text-lg" />
                        {course.durationMonth || course.duration} {t("courseDetails.duration")}
                      </li>
                    )}
                    <li className={`flex items-center gap-3 text-gray-600 work text-sm font-medium ${bengaliClass}`}>
                      <LuTrophy className="text-[#0b7f79] text-lg" />
                      {t("courseDetails.certificate")}
                    </li>
                    {modules.length > 0 && (
                      <li className="flex items-center gap-3 text-gray-600 work text-sm font-medium">
                        <MdOutlineMenuBook className="text-[#0b7f79] text-lg" />
                        {language === "bn" ? `${new Intl.NumberFormat("bn-BD").format(modules.length)}টি মডিউল` : `${modules.length} Modules`}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-50">
                  <ShareCourse course={course} bn={language === "bn"} />
                  <p className={`text-xs text-gray-400 font-bold work cursor-help hover:text-teal-500 transition-colors uppercase tracking-widest ${bengaliClass}`}>{t("courseDetails.giftCourse")}</p>
                </div>
              </div>
            </div>

            {/* Popular Courses Secondary Widget */}
            <div className="bg-gray-50 rounded-md p-6 space-y-6 border border-gray-200">
              <h3 className={`text-xl font-bold outfit text-gray-900 ${bengaliClass}`}>{t("courseDetails.recommendedCourses")}</h3>
              <div className="space-y-6">
                {popularCourses.map(item => (
                  <Link href={courseHref(item)} key={item.id} className="flex gap-4 group">
                    <div className="w-20 h-20 rounded-md overflow-hidden flex-shrink-0 bg-white shadow-sm border border-gray-100">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-sm font-bold outfit text-gray-900 group-hover:text-teal-500 transition-colors line-clamp-2 leading-tight">{item.title}</h4>
                      <div className="flex items-center gap-1 text-amber-400 text-xs">
                        <FaStar />
                        <span className="text-gray-900 font-bold ml-1">{item.rating}</span>
                      </div>
                      <span className="text-teal-600 font-bold work text-xs">{priceLabel(item)}</span>
                    </div>
                  </Link>
                ))}
              </div>
              <Link href="/courses" className={`flex items-center justify-center w-full py-3 text-teal-600 font-bold work text-sm border border-gray-200 rounded-md hover:bg-teal-50 transition-all ${bengaliClass}`}>
                {t("courseDetails.viewAllCourses")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Payment Method Modal ═══ */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="px-6 py-5 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white">
              <h3 className="text-lg font-bold">Select Payment Method</h3>
              <p className="text-white/80 text-sm mt-1">{course.title} — {priceLabel(course)}</p>
            </div>
            <div className="p-6 space-y-3">
              {[
                { id: 'bkash', label: 'bKash', desc: 'Mobile banking payment', color: 'bg-pink-50 border-pink-200', icon: '🅱️' },
                { id: 'sslcommerz', label: 'Card / Net Banking', desc: 'VISA, MasterCard, Nagad via SSLCommerz', color: 'bg-blue-50 border-blue-200', icon: '💳' },
                { id: 'manual', label: 'Bank Transfer', desc: 'Manual bank transfer, admin verification required', color: 'bg-amber-50 border-amber-200', icon: '🏦' },
              ].map(method => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${paymentMethod === method.id
                    ? 'border-[#41bfb8] bg-teal-50/50 shadow-md'
                    : `${method.color} hover:shadow-sm`
                    }`}
                >
                  <span className="text-2xl">{method.icon}</span>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">{method.label}</p>
                    <p className="text-xs text-gray-500">{method.desc}</p>
                  </div>
                  {paymentMethod === method.id && <FiCheck className="text-[#41bfb8]" size={20} />}
                </button>
              ))}
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handlePayment}
                disabled={paymentLoading}
                className="flex-1 py-3 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white font-bold rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {paymentLoading ? <FiLoader className="animate-spin" /> : <FiShoppingCart />}
                Pay Now
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SingleCourse;
