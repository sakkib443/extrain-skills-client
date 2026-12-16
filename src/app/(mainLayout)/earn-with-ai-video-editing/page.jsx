import AiVideoEditingLanding from "@/components/landing/AiVideoEditingLanding";
import VisitCounter from "@/components/landing/VisitCounter";

export const metadata = {
  title: "Earn with AI Video Editing | Extrain Skills",
  description: "Make cartoon videos with AI, edit them and publish them on your own Facebook page. A live online course by Extrain Skills.",
};

export default function Page() {
  return (
    <>
      <VisitCounter page="/earn-with-ai-video-editing" />
      <AiVideoEditingLanding />
    </>
  );
}
