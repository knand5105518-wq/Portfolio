import React from "react";
import { fileUrl } from "../lib/api";
import { fallbacks } from "../data";
import { eyebrowRole, shortName, tickerItemsFrom } from "../lib/present";

export function Hero({ profile = {}, skills = [], resumeDownload }) {
  // The uploaded photo wins; the bundled asset only covers a fresh database.
  const photo = profile.photo ? fileUrl(profile.photo) : fallbacks.photo;
  const tickerItems = tickerItemsFrom(skills);

  return (
    <>
      <section className="hero">
        <div className="reveal">
          <small className="eyebrow">● {eyebrowRole(profile.role) || "SOFTWARE DEVELOPER"}</small>
          <h1>
            Building <em>real-world</em> web experiences.
          </h1>
          <p>
            {profile.about ||
              `I'm ${profile.name || "Krishna Nand Vishwakarma"}, a Software Developer focused on modern web applications, clean code, REST APIs, responsive interfaces and practical full-stack development.`}
          </p>
          <div className="actions">
            <a className="btn" href="#projects">
              View My Work →
            </a>
            <a className="btn alt" href={resumeDownload} target="_blank" rel="noopener noreferrer">
              Download Resume ↓
            </a>
          </div>
          <div className="social">
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
            )}
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            )}
            {profile.email && <a href={`mailto:${profile.email}`}>Email ↗</a>}
          </div>
        </div>

        <div className="visual reveal">
          <div className="orbit" aria-hidden="true" />
          <div className="orbit orbit-sm" aria-hidden="true" />
          <figure className="photo">
            <img
              src={photo}
              alt={`Portrait of ${profile.name || "the portfolio owner"}`}
              width="390"
              height="520"
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>
              <b>{shortName(profile.name)}</b>
              <span>{profile.role}</span>
            </figcaption>
          </figure>
          <p className="badge">
            &lt;/&gt; Full Stack
            <small>React · Node · MongoDB</small>
          </p>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              {tickerItems.map((item) => (
                <i key={item}>{item}</i>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
