import React from "react";
import { education } from "../data";

export function Education() {
  return (
    <section className="section reveal">
      <small>05</small>
      <h2>Education</h2>
      <div className="edu">
        <div>
          <b>{education.period}</b>
          <h3>{education.degree}</h3>
          <p>{education.detail}</p>
        </div>
        <strong>
          {education.score}
          <small>{education.outOf}</small>
        </strong>
      </div>
    </section>
  );
}
