"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { LuBookOpen, LuChevronDown, LuLayoutGrid, LuZap, LuMonitorPlay, LuRadio, LuSearch, LuSearchX, LuShapes, LuSparkles, LuX } from "react-icons/lu";
import CourseCard from "@/components/sheard/CourseCard";
import { setSelectedCategories } from "@/redux/categorySlice";
import { useLanguage } from "@/context/LanguageContext";

// Offline courses are hidden for now; add an "Offline" row here and drop the filter below to bring them back
const TYPES = [
  { value: "All", Icon: LuShapes, en: "All", bn: "সব" },
  { value: "Online", Icon: LuRadio, en: "Online", bn: "অনলাইন" },
  { value: "Recorded", Icon: LuMonitorPlay, en: "Recorded", bn: "রেকর্ডেড" },
];

// Full courses and short courses; courses saved before this existed are full courses
const KINDS = [
  { value: "All", Icon: LuLayoutGrid, en: "All Courses", bn: "সব কোর্স" },
  { value: "full", Icon: LuBookOpen, en: "Full Course", bn: "ফুল কোর্স" },
  { value: "short", Icon: LuZap, en: "Short Course", bn: "শর্ট কোর্স" },
];
const kindOf = (course) => (course.courseKind === "short" ? "short" : "full");

const SORTS = [
  { value: "default", en: "Recommended", bn: "আমাদের বাছাই" },
  { value: "rating", en: "Top rated", bn: "সেরা রেটিং" },
  { value: "students", en: "Most popular", bn: "সবচেয়ে জনপ্রিয়" },
  { value: "price-low", en: "Price: low to high", bn: "দাম: কম থেকে বেশি" },
  { value: "price-high", en: "Price: high to low", bn: "দাম: বেশি থেকে কম" },
];

const price = (course) => parseInt(String(course.offerPrice || course.fee || "").replace(/[^\d]/g, ""), 10) || 0;
const SORTERS = {
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
  students: (a, b) => (b.totalStudentsEnroll || 0) - (a.totalStudentsEnroll || 0),
  "price-low": (a, b) => price(a) - price(b),
  "price-high": (a, b) => price(b) - price(a),
};

const Dropdown = ({ Icon, label, value, onChange, children }) => (
  <div className="relative">
    <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-[#EA580C]" />
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="h-11 w-full cursor-pointer appearance-none rounded-md border border-gray-200 bg-white pl-9 pr-9 text-sm font-semibold text-gray-700 transition-colors hover:border-[#EA580C]/50 focus:border-[#EA580C] focus:outline-none sm:w-52"
    >
      {children}
    </select>
    <LuChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
  </div>
);

const CourseBrowser = () => {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const isBn = language === "bn";
  const lang = isBn ? "bn" : "en";
  const bengaliClass = isBn ? "hind-siliguri" : "";
  const num = (n) => new Intl.NumberFormat(isBn ? "bn-BD" : "en-US").format(n);

  const { courses = [], loading } = useSelector((state) => state.courses || {});
  const { items: categories = [], selectedCategories = [] } = useSelector((state) => state.categories || {});

  const urlType = searchParams.get("type");
  const urlCategory = searchParams.get("category");
  const validType = (value) => (TYPES.some((type) => type.value === value) ? value : "All");
  const urlKind = searchParams.get("kind");
  const validKind = (value) => (KINDS.some((kind) => kind.value === value) ? value : "All");
  const [selectedKind, setSelectedKind] = useState(() => validKind(urlKind));
  const [seenUrlKind, setSeenUrlKind] = useState(urlKind);
  const [selectedType, setSelectedType] = useState(() => validType(urlType));
  const [seenUrlType, setSeenUrlType] = useState(urlType);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");

  // A menu link can change ?type= while this page is open
  if (urlType !== seenUrlType) {
    setSeenUrlType(urlType);
    setSelectedType(validType(urlType));
  }

  if (urlKind !== seenUrlKind) {
    setSeenUrlKind(urlKind);
    setSelectedKind(validKind(urlKind));
  }

  useEffect(() => {
    dispatch(setSelectedCategories(urlCategory ? [urlCategory] : []));
  }, [urlCategory, dispatch]);

  const categoryName = (id) => categories.find((c) => c._id === id || c.id === id)?.name || (typeof id === "string" && id.length < 20 ? id : "");
  const activeCategory = selectedCategories[0] || null;
  const query = search.trim().toLowerCase();

  const matchesSearch = (course) =>
    !query || [course.title, course.technology, categoryName(course.category)].some((text) => text?.toLowerCase().includes(query));
  const matchesType = (course, type) => type === "All" || course.type === type;
  const matchesKind = (course, kind) => kind === "All" || kindOf(course) === kind;
  const matchesCategory = (course, name) => !name || categoryName(course.category) === name;

  const offered = courses.filter((course) => course && course.type !== "Offline");
  const searched = offered.filter(matchesSearch);
  const results = searched.filter((course) => matchesKind(course, selectedKind) && matchesType(course, selectedType) && matchesCategory(course, activeCategory));
  if (SORTERS[sortBy]) results.sort(SORTERS[sortBy]);

  // Only categories that have a course (or the one already picked)
  const usedCategories = categories.filter(
    (c) => c.name !== "All" && (c.name === activeCategory || offered.some((course) => categoryName(course.category) === c.name))
  );

  const hasFilters = selectedKind !== "All" || selectedType !== "All" || activeCategory || query;
  const clearAll = () => {
    setSelectedKind("All");
    setSelectedType("All");
    setSearch("");
    dispatch(setSelectedCategories([]));
  };

  return (
    <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
      {/* One slim line of filters */}
      <div className="flex flex-col gap-3 border-b border-gray-200 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={isBn ? "কোর্স ফিল্টার" : "Course filter"} className="inline-flex max-w-full flex-nowrap items-center gap-0.5 self-start overflow-x-auto whitespace-nowrap rounded-md border border-gray-200 bg-gray-50 p-1 lg:shrink-0 lg:self-auto">
          {TYPES.map(({ value, Icon, ...text }) => {
            // "All" is on only when neither the class type nor the course kind is narrowed
            const active = value === "All" ? selectedType === "All" && selectedKind === "All" : selectedType === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedType(value);
                  if (value === "All") setSelectedKind("All");
                }}
                className={`inline-flex cursor-pointer shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-[13px] font-semibold transition-all ${
                  active ? "bg-[#EA580C] text-white shadow-md shadow-[#EA580C]/25" : "text-gray-600 hover:bg-white hover:text-[#EA580C]"
                } ${bengaliClass}`}
              >
                <Icon aria-hidden="true" className="hidden text-base xl:block" />
                {text[lang]}
              </button>
            );
          })}
          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-gray-300" />
          {KINDS.filter((kind) => kind.value !== "All").map(({ value, Icon, ...text }) => {
            const active = selectedKind === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedKind(active ? "All" : value)}
                className={`inline-flex cursor-pointer shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-[13px] font-semibold transition-all ${
                  active ? "bg-[#0b7f79] text-white shadow-md shadow-[#0b7f79]/25" : "text-gray-600 hover:bg-white hover:text-[#0b7f79]"
                } ${bengaliClass}`}
              >
                <Icon aria-hidden="true" className="hidden text-base xl:block" />
                {text[lang]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:flex-1 lg:w-64 lg:flex-none">
            <LuSearch aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label={isBn ? "কোর্স খুঁজুন" : "Search courses"}
              placeholder={isBn ? "কোর্স খুঁজুন" : "Search courses"}
              className={`h-11 w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-800 focus:border-[#EA580C] focus:outline-none ${bengaliClass}`}
            />
          </div>
          <Dropdown Icon={LuLayoutGrid} label={isBn ? "ক্যাটাগরি" : "Category"} value={activeCategory || ""} onChange={(value) => dispatch(setSelectedCategories(value ? [value] : []))}>
            <option value="">{isBn ? "সব ক্যাটাগরি" : "All Categories"}</option>
            {usedCategories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Dropdown>
          <Dropdown Icon={LuSparkles} label={isBn ? "সাজান" : "Sort by"} value={sortBy} onChange={setSortBy}>
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort[lang]}
              </option>
            ))}
          </Dropdown>
        </div>
      </div>

      <div className="mb-4 mt-4 flex min-h-6 items-center justify-between gap-3 text-sm text-gray-500">
        <p aria-live="polite" className={bengaliClass}>
          <strong className="text-[#EA580C]">{num(results.length)}</strong> {isBn ? "টি কোর্স" : results.length === 1 ? "course" : "courses"}
        </p>
        {hasFilters && (
          <button type="button" onClick={clearAll} className={`inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-[#EA580C] ${bengaliClass}`}>
            <LuX aria-hidden="true" />
            {isBn ? "ফিল্টার মুছুন" : "Clear filters"}
          </button>
        )}
      </div>

      {/* Courses */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[420px] animate-pulse rounded-md bg-gray-100" />
          ))}
        </div>
      ) : results.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((course, i) => (
            <li key={course._id || course.id} className="course-in" style={{ animationDelay: `${i * 60}ms` }}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-md border border-dashed border-gray-300 bg-white py-16 text-center">
          <LuSearchX aria-hidden="true" className="mx-auto text-5xl text-[#EA580C]/60" />
          <h3 className={`mt-4 text-xl font-bold text-gray-800 ${bengaliClass}`}>{isBn ? "এই ফিল্টারে কোনো কোর্স নেই" : "No course matches these filters yet"}</h3>
          <p className={`mt-1 text-sm text-gray-500 ${bengaliClass}`}>{isBn ? "ফিল্টার বদলে দেখুন, অথবা সব কোর্স দেখুন।" : "Try another option, or see everything we teach."}</p>
          <button type="button" onClick={clearAll} className={`mt-5 cursor-pointer rounded-md bg-[#EA580C] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#C2410C] ${bengaliClass}`}>
            {isBn ? "সব কোর্স দেখুন" : "Show all courses"}
          </button>
        </div>
      )}
    </div>
  );
};

export default CourseBrowser;
