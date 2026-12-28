import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ExternalLink,
  Github,
  ArrowLeft,
  Calendar,
  Users,
  Code,
  Globe,
  Award,
  Tag,
  CheckCircle,
} from "lucide-react";
import styles from "./ProjectDetail.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const toArray = (v) => {
  if (Array.isArray(v)) return v;
  if (v == null) return [];
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      if (Array.isArray(p)) return p;
    } catch {}
    return v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const ProjectDetail = () => {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/api/agency/portfolio/${slug}`);
        const data = await res.json();
        if (data.success) {
          setProject(data.project);
          setRelated(data.relatedProjects || []);
        } else {
          setError(data.error || "Project not found");
        }
      } catch (e) {
        setError("Failed to load project");
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [slug]);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <p>Loading project…</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <Link to="/portfolio" className={styles.backLink}>
            <ArrowLeft size={18} /> Back to Portfolio
          </Link>
          <h2>{error || "Project not found"}</h2>
        </div>
      </div>
    );
  }

  const techs = toArray(project.technologies);
  const feats = toArray(project.features);
  const gallery = toArray(project.gallery_images || project.images);
  const liveUrl = project.live_url || project.project_url || project.demo_url;
  const heroImg =
    project.hero_image ||
    project.thumbnail ||
    project.thumbnail_url ||
    project.image;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link to="/portfolio" className={styles.backLink}>
          <ArrowLeft size={18} /> Back to Portfolio
        </Link>

        <header className={styles.header}>
          <div className={styles.meta}>
            {project.category && (
              <span>
                <Tag size={14} /> {project.category}
              </span>
            )}
            {project.year && (
              <span>
                <Calendar size={14} /> {project.year}
              </span>
            )}
            {(project.client_name || project.client) && (
              <span>
                <Users size={14} /> {project.client_name || project.client}
              </span>
            )}
          </div>

          <h1>{project.title}</h1>
          {project.description && (
            <p className={styles.subtitle}>{project.description}</p>
          )}

          <div className={styles.links}>
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
              >
                <ExternalLink size={18} /> Visit Live Site
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <Github size={18} /> GitHub
              </a>
            )}
            {project.case_study_url && (
              <a
                href={project.case_study_url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <Award size={18} /> Case Study
              </a>
            )}
          </div>
        </header>

        {heroImg && (
          <div className={styles.heroImage}>
            <img src={heroImg} alt={project.title} />
          </div>
        )}

        {project.challenge && (
          <section className={styles.section}>
            <h2>The Challenge</h2>
            <p>{project.challenge}</p>
          </section>
        )}

        {project.solution && (
          <section className={styles.section}>
            <h2>Our Solution</h2>
            <p>{project.solution}</p>
          </section>
        )}

        {project.content && (
          <section className={styles.section}>
            <h2>Overview</h2>
            <p>{project.content}</p>
          </section>
        )}

        {feats.length > 0 && (
          <section className={styles.section}>
            <h2>Key Features</h2>
            <ul className={styles.featureList}>
              {feats.map((f, i) => (
                <li key={i}>
                  <CheckCircle size={16} /> {f}
                </li>
              ))}
            </ul>
          </section>
        )}

        {techs.length > 0 && (
          <section className={styles.section}>
            <h2>
              <Code size={20} /> Technologies Used
            </h2>
            <div className={styles.tags}>
              {techs.map((t, i) => (
                <span key={i} className={styles.tag}>
                  {t}
                </span>
              ))}
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section className={styles.section}>
            <h2>Gallery</h2>
            <div className={styles.gallery}>
              {gallery.map((g, i) => (
                <img key={i} src={g} alt={`${project.title} ${i + 1}`} />
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className={styles.section}>
            <h2>Related Projects</h2>
            <div className={styles.relatedGrid}>
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/portfolio/${r.slug || r.id}`}
                  className={styles.relatedCard}
                >
                  <img
                    src={
                      r.thumbnail ||
                      r.thumbnail_url ||
                      r.image ||
                      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                    }
                    alt={r.title}
                  />
                  <h3>{r.title}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
