"use client";

import { LuFacebook, LuInstagram, LuLinkedin, LuMail, LuPhone, LuYoutube } from "react-icons/lu";
import { useSettings } from "@/context/SettingsContext";

const TopHeader = () => {
  const { settings } = useSettings();

  const phoneNumber = "+880 1711-946614";
  const email = settings?.email || "info.exrainweb@gmail.com";

  const socials = [
    { label: "Facebook", href: settings?.facebookUrl || "https://www.facebook.com/extrainweb", Icon: LuFacebook },
    { label: "YouTube", href: settings?.youtubeUrl || "https://extrainweb.com", Icon: LuYoutube },
    { label: "LinkedIn", href: settings?.linkedinUrl || "https://extrainweb.com", Icon: LuLinkedin },
    { label: "Instagram", href: "https://extrainweb.com", Icon: LuInstagram },
  ];

  const linkClass = "flex items-center gap-2 transition-colors hover:text-[#FB8A3C]";

  return (
    <div className="hidden bg-[#0b3a38] text-sm text-white/85 lg:block">
      <div className="container mx-auto flex h-10 items-center justify-between px-8">
        <div className="flex items-center gap-8">
          <a href={`tel:${phoneNumber.replace(/[\s-]/g, "")}`} className={linkClass}>
            <LuPhone aria-hidden="true" />
            {phoneNumber}
          </a>
          <a href={`mailto:${email}`} className={linkClass}>
            <LuMail aria-hidden="true" />
            {email}
          </a>
        </div>
        <div className="flex items-center gap-1">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-10 w-9 items-center justify-center text-base transition-colors hover:text-[#FB8A3C]"
            >
              <Icon aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopHeader;
