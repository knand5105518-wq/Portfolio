import React from "react";

export function Skills({ skills = [] }) {
  if (skills.length === 0) return null;

  return (
    <section id="skills" className="section reveal">
      <small>04</small>
      <h2>
        Tech <em>stack</em>
      </h2>
      <ul className="skills">
        {skills.map((skill) => (
          <li key={skill._id} title={`${skill.category} · ${skill.level}%`}>
            {skill.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
