import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Wrench,
  Briefcase,
  MailOpen,
  ArrowRight,
  Star,
  MessageSquare,
  Github,
  Globe,
  FileText,
} from "lucide-react";
import { api, fileUrl } from "../lib/api.js";
import { relativeTime, formatDate, initials } from "../lib/format.js";
import { StatCard } from "../components/ui/StatCard.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States.jsx";
import { PageHeader } from "../components/ui/PageHeader.jsx";

export default function Dashboard() {
  const [state, setState] = useState({ status: "loading", data: null, error: "" });

  const load = useCallback(async () => {
    setState((current) => ({ ...current, status: "loading" }));
    try {
      const { data } = await api.dashboard.stats();
      setState({ status: "ready", data, error: "" });
    } catch (error) {
      setState({ status: "error", data: null, error: error.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state.status === "loading") return <LoadingState label="Loading your dashboard…" />;
  if (state.status === "error") return <ErrorState message={state.error} onRetry={load} />;

  const { totals, recentProjects, recentMessages, currentRole, skillsByCategory, profile, resume } =
    state.data;

  const maxCategory = Math.max(1, ...Object.values(skillsByCategory));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${profile.name?.split(" ")[0] || "Admin"}`}
        description={
          currentRole
            ? `${currentRole.position} at ${currentRole.company}`
            : "Here is what your portfolio looks like right now."
        }
      >
        <Link to="/projects">
          <Button variant="ghost">Manage projects</Button>
        </Link>
        <Link to="/messages">
          <Button>Open inbox</Button>
        </Link>
      </PageHeader>

      <div className="grid grid-4">
        <StatCard
          label="Total Projects"
          value={totals.projects}
          hint={`${totals.featuredProjects} featured`}
          icon={FolderKanban}
        />
        <StatCard
          label="Total Skills"
          value={totals.skills}
          hint={`${Object.keys(skillsByCategory).length} categories`}
          icon={Wrench}
        />
        <StatCard
          label="Experience"
          value={totals.experienceLabel}
          hint={`${totals.experiences} role${totals.experiences === 1 ? "" : "s"} recorded`}
          icon={Briefcase}
        />
        <StatCard
          label="Unread Messages"
          value={totals.unreadMessages}
          hint={`${totals.messages} received in total`}
          icon={MailOpen}
        />
      </div>

      <div className="grid grid-2" style={{ marginTop: 14 }}>
        <Card
          title="Recent Projects"
          action={
            <Link className="badge badge-accent" to="/projects">
              View all <ArrowRight size={12} aria-hidden="true" />
            </Link>
          }
        >
          {recentProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Add your first project to show it on the portfolio."
            />
          ) : (
            <ul className="list-plain">
              {recentProjects.map((project) => (
                <li key={project._id} className="list-row">
                  <span className="avatar" style={{ borderRadius: 10, width: 38, height: 38 }}>
                    {project.image ? (
                      <img src={fileUrl(project.image)} alt="" />
                    ) : (
                      initials(project.name)
                    )}
                  </span>
                  <span className="meta">
                    <b>{project.name}</b>
                    <span>{project.technologies.slice(0, 4).join(" · ") || "No technologies"}</span>
                  </span>
                  <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {project.featured && (
                      <span className="badge badge-accent">
                        <Star size={11} aria-hidden="true" /> Featured
                      </span>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.name} on GitHub`}
                      >
                        <Github size={15} />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.name} live site`}
                      >
                        <Globe size={15} />
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title="Recent Messages"
          action={
            <Link className="badge badge-accent" to="/messages">
              View all <ArrowRight size={12} aria-hidden="true" />
            </Link>
          }
        >
          {recentMessages.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              description="Messages sent through the portfolio contact form land here."
            />
          ) : (
            <ul className="list-plain">
              {recentMessages.map((message) => (
                <li key={message._id} className="list-row">
                  <span className="avatar" style={{ width: 38, height: 38 }}>
                    {initials(message.name)}
                  </span>
                  <span className="meta">
                    <b>
                      {message.name}
                      {!message.isRead && (
                        <span className="badge badge-accent" style={{ marginLeft: 8 }}>
                          New
                        </span>
                      )}
                    </b>
                    <span>{message.message}</span>
                  </span>
                  <span style={{ fontSize: 11, color: "var(--faint)", whiteSpace: "nowrap" }}>
                    {relativeTime(message.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-2" style={{ marginTop: 14 }}>
        <Card title="Skills by category">
          <div style={{ display: "grid", gap: 11 }}>
            {Object.keys(skillsByCategory).length === 0 ? (
              <EmptyState
                icon={Wrench}
                title="No skills yet"
                description="Add skills to group them here."
              />
            ) : (
              Object.entries(skillsByCategory).map(([category, count]) => (
                <div className="bar-row" key={category}>
                  <span style={{ color: "var(--muted)" }}>{category}</span>
                  <span className="bar-track">
                    <span
                      className="bar-fill"
                      style={{ width: `${(count / maxCategory) * 100}%` }}
                    />
                  </span>
                  <span style={{ textAlign: "right", fontWeight: 600 }}>{count}</span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Resume">
          {resume ? (
            <div className="file-row">
              <span className="icon" aria-hidden="true">
                <FileText size={19} />
              </span>
              <span className="meta">
                <b>{resume.originalName}</b>
                <span>Uploaded {formatDate(resume.uploadedAt)}</span>
              </span>
              <Link to="/resume">
                <Button variant="ghost" size="sm">
                  Manage
                </Button>
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No resume uploaded"
              description="Upload a PDF so visitors can download your resume."
              action={
                <Link to="/resume">
                  <Button size="sm">Upload resume</Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>
    </>
  );
}
