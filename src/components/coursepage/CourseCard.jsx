"use client";

import Link from "next/link";
import { BiCategory } from "react-icons/bi";
import { FaWhatsapp } from "react-icons/fa";
import { LuBookOpenCheck } from "react-icons/lu";
import { FiShoppingCart } from "react-icons/fi";
import { useSettings } from "@/context/SettingsContext";

const CourseCard = ({ course }) => {
  const { id, title, category, type, image, fee, rating } = course;
  const { settings } = useSettings();
  // Clean the number - remove all non-numeric characters (+, spaces, dashes)
  const rawNumber = '8801335202802';
  const whatsappNumber = rawNumber.replace(/[^0-9]/g, '');

  return (
    <div className="relative bg-transparent cursor-pointer transition-transform duration-700 ease-in-out hover:scale-[1.03] hover:shadow-xl group perspective rounded-xl">
      <div className="rounded-md border border-gray-200 bg-white p-2 text-gray-800 overflow-hidden transition-all duration-700 ease-in-out">

        {/* Thumbnail */}
        <Link href={`/${id}`}>
          <div className="relative h-52 w-full overflow-hidden rounded-xl">
            <img
              src={image}
              alt={title}
              className="h-full w-full rounded-xl object-cover transform transition-transform duration-700 ease-in-out group-hover:scale-105"
            />
          </div>
        </Link>

        {/* Course Info */}
        <div className="mt-5 space-y-1 text-left pl-4">
          <div className="flex justify-between pr-8">
            <div className="flex items-center gap-1">
              <BiCategory />
              <p className="text-[13px] work">{category}</p>
            </div>
            <p className="bg-[#F79952] text-white text-[13px] px-2 py-1 work rounded-[4px]">
              {type}
            </p>
          </div>

          <Link href={`/${id}`}>
            <h2 className="text-[22px] font-bold w-10/12 h-17 outfit-semibold csd line-clamp-2">
              {title}
            </h2>
          </Link>

          <div className="flex justify-between pr-8 items-center">
            <p className="text-lg font-semibold text-gray-800 work">
              Course Fee: {fee}
            </p>
            <div className="rating text-sm flex gap-1">
              {[...Array(5)].map((_, i) => (
                <input
                  key={i}
                  type="radio"
                  name={`rating-${id}`}
                  className="mask mask-star-2 bg-orange-400 w-5"
                  aria-label={`${i + 1} star`}
                  defaultChecked={i + 1 === rating}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}

        <div className="flex justify-between gap-2 items-center mt-2 mb-2">
          <Link
            href={`/${id}`}
            className="flex gap-1.5 text-xl items-center border bg-[#41bfb8] border-[#41bfb8] px-3 ml-2 py-2 rounded-md"
          >
            <LuBookOpenCheck className="text-md font-semibold text-white" />
            <p className="work tracking-tight text-[14px] text-white">
              Details
            </p>
          </Link>

          <Link
            href={`/checkout/${id}`}
            className="flex gap-1.5 text-xl items-center border bg-[#F79952] border-[#F79952] px-3 py-2 rounded-md hover:bg-[#e88a42] transition"
          >
            <FiShoppingCart className="text-md font-semibold text-white" />
            <p className="work tracking-tight text-[14px] text-white">
              Enroll Now
            </p>
          </Link>

          <Link
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
              `আমি "${title}" কোর্সটি করতে চাই।`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="flex gap-1 text-xl items-center border border-[#41bfb8] px-3 py-2 mr-2 rounded-md hover:bg-[#e0f7f5] cursor-pointer transition">
              <FaWhatsapp className="text-xl text-[#41bfb8] font-medium" />
            </div>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default CourseCard;
