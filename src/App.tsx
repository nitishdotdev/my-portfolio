import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/components/theme-provider";
import { VisitorProvider } from "@/context/VisitorContext";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { SideIndex } from "@/components/SideIndex";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Contact } from "@/sections/Contact";
import { Projects } from "@/sections/Projects";
import { Experience } from "@/sections/Experience";
import { OpenSource } from "@/sections/OpenSource";
import { TechStack } from "@/sections/TechStack";
import { Writing } from "@/sections/Writing";
import { GithubActivity } from "@/sections/GithubActivity";
import { CommandPalette } from "@/components/command-palette";
import { WritingPage } from "@/pages/WritingPage";
import { Konami } from "@/components/konami";
import { RouteSeo } from "@/components/route-seo";
import { TabTitle } from "@/components/tab-title";
import { GlobalShortcuts } from "@/components/global-shortcuts";
import { ShortcutsHelp } from "@/components/shortcuts-help";
import { CursorTrail } from "@/components/cursor-trail";
import { CustomCursor } from "@/components/custom-cursor";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function MainLayout({ onOpenPalette }: { onOpenPalette: () => void }) {
  return (
    <>
      <Hero onOpenPalette={onOpenPalette} />
      <About />
      <Contact />
      <Projects isSearchable={false} />
      <Experience />
      <OpenSource />
      <TechStack />
      <Writing limit={4} />
      <GithubActivity />
    </>
  );
}

export function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);

  const togglePalette = () => {
    setHelpOpen(false);
    setPaletteOpen((prev) => !prev);
  };
  const openHelp = () => {
    setPaletteOpen(false);
    setHelpOpen(true);
  };

  // Dynamically load the cursor-following pixel cat (oneko.js)
  useEffect(() => {
    if (document.getElementById("oneko-script")) return;

    const script = document.createElement("script");
    script.id = "oneko-script";
    script.src = "/oneko.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      script.remove();
      const neko = document.getElementById("oneko");
      if (neko) neko.remove();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <VisitorProvider>
          <ScrollToTop />
          <RouteSeo />
          <TabTitle />
          <Konami />
          <GlobalShortcuts
            paletteOpen={paletteOpen}
            helpOpen={helpOpen}
            onTogglePalette={togglePalette}
            onOpenHelp={openHelp}
          />
          <CursorTrail disabled={paletteOpen || helpOpen} />
          <CustomCursor />
          <div className="min-h-screen bg-[var(--bg)] font-sans text-[var(--fg)] antialiased transition-colors duration-300 relative">
            <Nav onOpenPalette={() => setPaletteOpen(true)} />
            <SideIndex />

            <main className="relative z-10">
              <Routes>
                <Route path="/" element={<MainLayout onOpenPalette={() => setPaletteOpen(true)} />} />
                <Route path="/projects" element={<Projects isSearchable />} />
                <Route path="/experience" element={<><Experience isPage /><OpenSource /></>} />
                <Route path="/contact" element={<Contact isPage />} />
                <Route path="/writing" element={<WritingPage />} />
              </Routes>
            </main>

            <Footer />
            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onOpenHelp={openHelp} />
            <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
          </div>
        </VisitorProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
