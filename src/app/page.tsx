import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { Coordinates } from "@/site/Coordinates";
import { DraftingGrid } from "@/site/Sheet";
import { AboutA } from "@/site/sections/AboutA";
import { ContactA, EducationA } from "@/site/sections/ClosingA";
import { ExperienceA } from "@/site/sections/ExperienceA";
import { HeroA } from "@/site/sections/HeroA";
import { MatrixA } from "@/site/sections/MatrixA";
import { ProjectsA } from "@/site/sections/ProjectsA";
import { Assistant } from "@/assistant/Assistant";
import { BuildTour } from "@/site/BuildTour";
import { SheetMap } from "@/site/SheetMap";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// "Digital Architect": the portfolio drawn as a set of architectural sheets.
// Every fact comes from src/data/profile.ts.
export default function Home() {
  return (
    <>
      <DraftingGrid />
      <SiteHeader numberPrefix="A-" tagline="Digital Architect" />
      <main id="main" className="relative z-10 mx-auto max-w-[1600px] overflow-x-clip">
        <HeroA />
        <AboutA />
        <ExperienceA />
        <ProjectsA />
        <MatrixA />
        <EducationA />
        <ContactA />
      </main>
      <Coordinates />
      <SheetMap />
      <Assistant />
      <BuildTour />
    </>
  );
}
