import AboutHero from "@/components/Aboutpage/AboutHero";
import Count from "@/components/Aboutpage/Count";
import Mission from "@/components/Aboutpage/Mission";

const AboutPage = () => {
  return (
    <div className="min-h-screen">
      <AboutHero />
      <Count />
      <Mission />
    </div>
  );
};

export default AboutPage;
