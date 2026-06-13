import { personalData } from "../utils/data/personal-data";
import AboutSection from "../src/components/homepage/about";
import ContactSection from "../src/components/homepage/contact";
import Education from "../src/components/homepage/education";
import Experience from "../src/components/homepage/experience";
import HeroSection from "../src/components/homepage/hero-section";
import Projects from "../src/components/homepage/projects";
import Skills from "../src/components/homepage/skills";

async function getData() {
  const res = await fetch(`https://dev.to/api/articles?username=${personalData.devUsername}`)

  if (!res.ok) {
    throw new Error('Failed to fetch data')
  }

  const data = await res.json();

  const filtered = data.filter((item) => item?.cover_image).sort(() => Math.random() - 0.5);

  return filtered;
};

export default async function Home() {
  const blogs = await getData();

  return (
    <div suppressHydrationWarning >
      <HeroSection />
      <AboutSection />
      <Experience />
      <Skills />
      <Projects />
      <Education />
      {/* <Blog blogs={blogs} /> */}
      <ContactSection />
    </div>
  )
};