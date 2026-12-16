import AiVideoEditingLanding from "@/components/landing/AiVideoEditingLanding";
import VisitCounter from "@/components/landing/VisitCounter";

const SITE = "https://extrainskills.com";
const PAGE_URL = `${SITE}/earn-with-ai-video-editing`;

// What a shared link shows on Facebook, Messenger and WhatsApp: a wide picture of the video with a
// play button, this headline and this line. The video tag lets Facebook play it in the feed if it chooses to.
const SHARE_TITLE = "AI ভিডিও বানিয়ে এক মাসেই ইনকাম করুন, শুধু হাতের মোবাইল দিয়েই";
const SHARE_TEXT = "AI দিয়ে কার্টুন ভিডিও বানানো, এডিট করা আর নিজের ফেসবুক পেজ থেকে আয় করা, একদম শুরু থেকে শিখুন। ভিডিওটা দেখুন।";
const SHARE_IMAGE = { url: `${SITE}/og/earn-with-ai-video-editing.jpg`, width: 1200, height: 630, alt: SHARE_TITLE, type: "image/jpeg" };

export const metadata = {
  title: "Earn with AI Video Editing | Extrain Skills",
  description: "Make cartoon videos with AI, edit them and publish them on your own Facebook page. A live online course by Extrain Skills.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "video.other",
    url: PAGE_URL,
    title: SHARE_TITLE,
    description: SHARE_TEXT,
    locale: "bn_BD",
    images: [SHARE_IMAGE],
    videos: [{ url: `${SITE}/videos/ai-cartoon-intro.mp4`, secureUrl: `${SITE}/videos/ai-cartoon-intro.mp4`, type: "video/mp4", width: 720, height: 900 }],
  },
  twitter: { card: "summary_large_image", title: SHARE_TITLE, description: SHARE_TEXT, images: [SHARE_IMAGE.url] },
};

export default function Page() {
  return (
    <>
      <VisitCounter page="/earn-with-ai-video-editing" />
      <AiVideoEditingLanding />
    </>
  );
}
