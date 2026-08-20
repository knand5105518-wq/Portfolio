import React from "react";
import { experiencePeriod } from "../lib/present";

export function Experience({ experience = [] }) {
  if (experience.length === 0) return null;

  return (
    <section id="experience" className="section reveal">
      <small>02</small>
      <h2>Experience</h2>
      <div className="timeline">
        {experience.map((job) => (
          <article key={job._id}>
            <span>{experiencePeriod(job)}</span>
            <h3>{job.position}</h3>
            {job.technologies?.length > 0 && <b>{job.technologies.join(" · ")}</b>}
            <p>{job.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
