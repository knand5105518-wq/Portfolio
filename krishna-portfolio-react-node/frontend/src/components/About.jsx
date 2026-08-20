import React from "react";
import { education } from "../data";

export function About({ profile = {}, projects = [], skills = [] }) {
  return (
    <section id="about" className="section split reveal">
      <div>
        <small>01</small>
        <h2>
          About <em>me</em>
        </h2>
      </div>
      <div>
        <p className="lead">
          {profile.about ||
            "Computer Science Engineering graduate with hands-on experience across the MERN stack, a live client project, an ML-integrated web application and web development internship experience."}
        </p>
        <p className="muted">
          I enjoy turning requirements into responsive interfaces, reliable backend services and
          practical user experiences.
        </p>
        <dl className="stats">
          <div>
            <dt>{education.statValue}</dt>
            <dd>{education.statLabel}</dd>
          </div>
          <div>
            <dt>{projects.length}</dt>
            <dd>{projects.length === 1 ? "Project" : "Projects"}</dd>
          </div>
          <div>
            <dt>{skills.length}</dt>
            <dd>Technologies</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
