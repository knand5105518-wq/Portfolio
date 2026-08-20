import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

/**
 * Loads everything the public site renders in one parallel pass.
 *
 * Profile, experience, projects and skills are required — if any of them fail
 * the page shows an error. The resume is optional: a portfolio without one
 * uploaded should still render, so its failure degrades to `null`.
 */
export function usePortfolio() {
  const [state, setState] = useState({ status: "loading", data: null, error: "" });

  const load = useCallback(async (signal) => {
    setState((current) => ({ ...current, status: "loading", error: "" }));

    try {
      const [profile, experience, projects, skills, resume] = await Promise.all([
        api.profile({ signal }),
        api.experience({ signal }),
        api.projects({ signal }),
        api.skills({ signal }),
        api.resume({ signal }).catch(() => ({ data: null })),
      ]);

      if (signal?.aborted) return;

      setState({
        status: "ready",
        error: "",
        data: {
          profile: profile.data || {},
          experience: experience.data || [],
          projects: projects.data || [],
          skills: skills.data || [],
          resume: resume.data || null,
        },
      });
    } catch (error) {
      if (error.name === "AbortError" || signal?.aborted) return;
      setState({ status: "error", data: null, error: error.message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return { ...state, reload: () => load() };
}
