"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { fetchCategories } from "@/redux/categorySlice";
import Concerns from "@/components/Home/Concerns";
import Hero from "@/components/Home/Hero";
import HomeCategory from "@/components/Home/HomeCategory";
import PopularCourse from "@/components/Home/PopularCourse";
import SeminarAndEvent from "@/components/Home/SeminarAndEvent";
import CourseTracks from "@/components/Home/CourseTracks";
import SuccesHistory from "@/components/Home/SuccesHistory";
import HowItWorks from "@/components/Home/HowItWorks";
import { fetchCoursesData } from "@/redux/CourseSlice";

const HomePage = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCoursesData());
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="overflow-hidden">
      {/* Each component now has its own internal scroll animations */}
      <Hero />
      <HomeCategory />
      <PopularCourse />
      <HowItWorks />
      <SeminarAndEvent />
      <Concerns />
      <CourseTracks />
      <SuccesHistory />
    </div>
  );
};

export default HomePage;

