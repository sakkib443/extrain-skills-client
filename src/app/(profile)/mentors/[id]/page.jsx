import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import MentorPage from "@/components/Mentors/MentorPage";
import SakibulPage from "@/components/Mentors/SakibulPage";
import { SAKIBUL } from "@/components/Mentors/sakibulHasan";
import { SITE_URL, courseHref } from "@/lib/courseLink";
import { absolute, fetchList, findMentor, mentorHref, mentorSlug } from "@/lib/mentors";

// Once per visit, for both the title and the page
const readMentor = cache(async (param) => {
  const mentors = await fetchList("/mentors");
  if (!mentors) throw new Error("The mentor API did not answer");
  const mentor = findMentor(mentors, param);
  if (!mentor) notFound();
  // An old link with a number moves to the address with the mentor's name
  if (decodeURIComponent(param) !== mentorSlug(mentor) && findMentor(mentors, mentorSlug(mentor)) === mentor) permanentRedirect(mentorHref(mentor));
  if (mentorSlug(mentor) !== SAKIBUL.slug) return mentor;
  const { nameBn, phone, designation, details, specialized_area, work, socials, photos } = SAKIBUL; // this page has its own text
  const links = Object.fromEntries(Object.entries(socials).map(([key, url]) => [key, mentor[key] || url]));
  // The saved text is not shown there, so it must not travel inside the page either
  const { education_qualification: _e, work_experience: _w, lifeJourney: _l, ...saved } = mentor;
  return { ...saved, ...links, nameBn, phone, designation, details, specialized_area, profile: work[0][2], photos: photos.map(([file]) => `/images/mentor-gallery/${file}.webp`) };
});

// The first whole sentences that fit in a search result
const summaryOf = (m) => {
  const text = (m.details || `${m.name}, ${m.designation}. Mentor at Extrain Skills.`).replace(/\s+/g, " ").trim();
  if (text.length <= 165) return text;
  const cut = text.slice(0, 165);
  const end = Math.max(cut.lastIndexOf("।"), cut.lastIndexOf(". "));
  return end > 70 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

export async function generateMetadata({ params }) {
  const m = await readMentor((await params).id);
  const url = SITE_URL + mentorHref(m);
  const title = `${m.name} | ${m.designation} | Extrain Skills`;
  const description = summaryOf(m);
  const images = [{ url: absolute(m.image), alt: `${m.name}, ${m.designation}` }];
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: { type: "profile", url, title, description, locale: "en_US", siteName: "Extrain Skills", images },
    twitter: { card: "summary", title, description, images: images.map((i) => i.url) },
  };
}

// What Google reads to know who this person is
const dataOf = (m, courses) => {
  const url = SITE_URL + mentorHref(m);
  const company = { "@type": "EducationalOrganization", "@id": `${SITE_URL}/#organization`, name: "Extrain Skills", url: SITE_URL };
  const links = [m.facebook, m.linkedin, m.youtube, m.profile].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage", "@id": url, url, name: m.name, inLanguage: "bn", dateCreated: m.createdAt, dateModified: m.updatedAt,
        mainEntity: {
          "@type": "Person", "@id": `${url}#person`, name: m.name, alternateName: m.nameBn || undefined, jobTitle: m.designation, url,
          image: [m.image, ...(m.photos || [])].map(absolute), description: m.details || undefined, knowsAbout: [m.subject, ...(m.specialized_area || [])].filter(Boolean),
          worksFor: company, sameAs: links.length ? links : undefined,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [["Home", SITE_URL], ["Mentors", `${SITE_URL}/mentors`], [m.name, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
      },
      ...courses.map((c) => ({
        "@type": "Course", name: c.title, description: c.tagline || c.title, url: SITE_URL + courseHref(c), provider: company, instructor: { "@id": `${url}#person` },
      })),
    ],
  };
};

export default async function SingleMentor({ params }) {
  const found = await readMentor((await params).id);
  // The login behind the profile does not belong in a public page
  const { userId: _login, ...mentor } = found;
  const courses = ((await fetchList("/courses")) || [])
    .filter((c) => String(c.mentor?._id || c.mentor) === mentor._id && (!c.status || /^(active|published)$/i.test(c.status)))
    .map(({ _id, id, slug, title, image, type, tagline }) => ({ _id, id, slug, title, image, type, tagline }));
  const Page = mentorSlug(mentor) === SAKIBUL.slug ? SakibulPage : MentorPage;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataOf(mentor, courses)).replace(/</g, "\\u003c") }} />
      <Page mentor={mentor} courses={courses} />
    </>
  );
}
