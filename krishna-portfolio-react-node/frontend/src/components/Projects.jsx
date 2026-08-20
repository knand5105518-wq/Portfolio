import React from "react";
import { fileUrl } from "../lib/api";

export function Projects({ projects = [] }) {
  if (projects.length === 0) return null;

  return (
    <section id="projects" className="section reveal">
      <small>03</small>
      <h2>
        Featured <em>work</em>
      </h2>
      <div className="grid">
        {projects.map((project, index) => (
          <article className="project" key={project._id}>
            {/* Uploaded artwork replaces the gradient mockup when one exists.
                The m0–m3 gradients cycle so any number of projects stays varied. */}
            <div
              className={`mock m${index % 4} ${project.image ? "has-image" : ""}`}
              aria-hidden="true"
            >
              {project.image ? (
                <img src={fileUrl(project.image)} alt="" loading="lazy" decoding="async" />
              ) : (
                <>
                  <strong>{project.name}</strong>
                  <div>{project.technologies?.slice(0, 3).join(" · ")}</div>
                </>
              )}
            </div>
            <div className="pbody">
              <small>{String(index + 1).padStart(2, "0")}</small>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <div className="plinks">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    Live Project ↗<span className="sr-only"> — {project.name}</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    Source ↗<span className="sr-only"> — {project.name}</span>
                  </a>
                )}
              </div>
              <ul className="tags">
                {project.technologies?.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
