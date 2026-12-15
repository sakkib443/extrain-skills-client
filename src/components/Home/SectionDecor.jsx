// Soft background elements for a home page section. The parent must be `relative overflow-hidden`
// and its content `relative`, so these stay behind it. `flip` mirrors the layout.
const SectionDecor = ({ flip = false }) => (
  <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${flip ? "-scale-x-100" : ""}`}>
    {/* Glows */}
    <span className="absolute -left-40 -top-24 h-96 w-96 rounded-full bg-[#41bfb8]/15 blur-3xl" />
    <span className="absolute -bottom-32 -right-40 h-96 w-96 rounded-full bg-[#EA580C]/10 blur-3xl" />

    {/* Dot grids */}
    <span className="absolute left-[3%] top-14 hidden h-24 w-24 bg-[radial-gradient(#41bfb8_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-40 lg:block" />
    <span className="absolute bottom-14 right-[3%] hidden h-20 w-28 bg-[radial-gradient(#EA580C_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-30 lg:block" />

    {/* Floating shapes */}
    <span className="decor-float absolute right-[7%] top-16 hidden h-14 w-14 rounded-full border-[6px] border-[#EA580C]/15 md:block" />
    <span className="decor-float absolute bottom-20 left-[8%] hidden h-10 w-10 rounded-md border-4 border-[#41bfb8]/20 [animation-delay:-3s] md:block" />
    <span className="decor-float absolute left-[17%] top-24 hidden h-3 w-3 rounded-full bg-[#EA580C]/30 [animation-delay:-1.5s] xl:block" />
    <span className="decor-float absolute right-[18%] top-32 hidden h-2.5 w-2.5 rotate-45 bg-[#41bfb8]/50 [animation-delay:-4.5s] xl:block" />
  </div>
);

export default SectionDecor;
