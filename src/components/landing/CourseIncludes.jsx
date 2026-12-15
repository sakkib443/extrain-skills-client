import { LuHeadphones, LuUsers } from "react-icons/lu";

const ICONS = { support: LuHeadphones, community: LuUsers };
// Anek Bangla, set up by the landing page, keeps Bangla ১ readable in big numbers
const NUMBER = "[font-family:var(--font-number)]";

// What the course gives: a number where there is one, an icon otherwise. Two per row.
const CourseIncludes = ({ items }) => (
  <ul className="grid grid-cols-2 gap-2 sm:gap-3">
    {items.map(([icon, number, text]) => {
      const Icon = ICONS[icon];
      return (
        <li key={icon} className="flex items-center gap-2 rounded-md border border-[#41bfb8]/25 bg-white/80 px-2.5 py-2 text-left text-[0.8rem] font-medium leading-tight text-gray-800 shadow-sm sm:text-sm">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F7F5] text-[#0b7f79] ${number ? `${NUMBER} pt-0.5 text-xl` : "text-lg"}`}>
            {number || <Icon aria-hidden="true" />}
          </span>
          {text}
        </li>
      );
    })}
  </ul>
);

export default CourseIncludes;
