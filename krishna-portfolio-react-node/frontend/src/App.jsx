import React from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Experience } from "./components/Experience";
import { Projects } from "./components/Projects";
import { Skills } from "./components/Skills";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { PageError, PageLoading } from "./components/PageState";
import { useReveal } from "./hooks/useReveal";
import { useTheme } from "./hooks/useTheme";
import { usePortfolio } from "./hooks/usePortfolio";
import { fileUrl, resumeDownloadUrl } from "./lib/api";
import { fallbacks } from "./data";

export default function App() {
  const { theme, toggle } = useTheme();
  const { status, data, error, reload } = usePortfolio();

  // The sections only exist once the API data has rendered, so the reveal
  // observer has to attach on that pass rather than on first mount.
  useReveal(status === "ready");

  if (status === "loading") return <PageLoading />;
  if (status === "error") return <PageError message={error} onRetry={reload} />;

  const { profile, experience, projects, skills, resume } = data;

  // Uploaded resume wins; the bundled PDF only covers a fresh database so the
  // page never renders a dead download link.
  const resumeUrl = resume?.url ? fileUrl(resume.url) : fallbacks.resume;
  const resumeDownload = resume?.url ? resumeDownloadUrl : fallbacks.resume;

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      <Header
        theme={theme}
        onToggleTheme={toggle}
        profile={profile}
        resumeUrl={resumeUrl}
        ready={status === "ready"}
      />

      <main id="home">
        <Hero profile={profile} skills={skills} resumeDownload={resumeDownload} />
        <About profile={profile} projects={projects} skills={skills} />
        <Experience experience={experience} />
        <Projects projects={projects} />
        <Skills skills={skills} />
        <Education />
        <Contact profile={profile} />
      </main>

      <Footer profile={profile} />
    </>
  );
}
