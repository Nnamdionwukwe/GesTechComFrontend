import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  Github,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Users,
  Code,
  Globe,
  Award,
  Tag,
  CheckCircle,
  Home,
  Clock,
  Briefcase,
  Layers,
} from "lucide-react";
import styles from "./ProjectDetail.module.css";
import FAQ from "../FAQ/FAQ";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

/* ---------- robust data helpers ---------- */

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

const toSafeString = (v) => {
  if (v == null) return "";
  if (typeof v === "string") return v;
  try {
    return JSON.stringify(v);
  } catch {
    return "";
  }
};

/* ---------- skeleton ---------- */

const Skeleton = () => (
  <div className={styles.page}>
    <div className={styles.container}>
      <div className={styles.skeletonTop} />
      <div className={styles.skeletonTitle} />
      <div className={styles.skeletonSubtitle} />
      <div className={styles.skeletonHero} />
      <div className={styles.skeletonSection} />
      <div className={styles.skeletonSection} />
    </div>
  </div>
);

/* ---------- pills ---------- */

const Pill = ({ children, tone = "default" }) => (
  <span className={`${styles.pill} ${styles[`pill_${tone}`] || ""}`}>
    {children}
  </span>
);

/* ---------- main ---------- */

const ProjectDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(`${API_URL}/api/agency/portfolio/${slug}`);
        const data = await res.json();
        if (!active) return;
        if (data.success) {
          setProject(data.project);
          setRelated(data.relatedProjects || []);
        } else {
          setError(data.error || "Project not found");
        }
      } catch {
        if (active) setError("Failed to load project");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProject();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/portfolio");
    }
  };

  if (loading) return <Skeleton />;

  if (error || !project) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.notFound}>
            <div className={styles.notFoundIcon}>
              <Briefcase size={40} />
            </div>
            <h1>Project not found</h1>
            <p>{error || "This project may have been removed or renamed."}</p>
            <div className={styles.notFoundActions}>
              <Link to="/" className={styles.primaryBtn}>
                <Home size={18} /> Back to Home
              </Link>
              <Link to="/portfolio" className={styles.secondaryBtn}>
                <ArrowLeft size={18} /> View All Projects
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const techs = toArray(project.technologies);
  const feats = toArray(project.features);
  const gallery = toArray(project.gallery_images || project.images);

  const liveUrl =
    toSafeString(project.live_url) || toSafeString(project.project_url);
  const demoUrl = toSafeString(project.demo_url);
  const playStoreUrl = toSafeString(project.play_store_url);
  const appStoreUrl = toSafeString(project.app_store_url);
  const githubUrl = toSafeString(project.github_url);
  const caseStudyUrl = toSafeString(project.case_study_url);

  // If liveUrl is missing but demoUrl exists, treat demoUrl as the live link
  const primaryLiveUrl = liveUrl || demoUrl;
  const showSeparateDemo = liveUrl && demoUrl && liveUrl !== demoUrl;

  const heroImg =
    toSafeString(project.hero_image) ||
    toSafeString(project.thumbnail) ||
    toSafeString(project.thumbnail_url) ||
    toSafeString(project.image);

  const clientName = toSafeString(project.client_name || project.client);
  const category = toSafeString(project.category);
  const year = toSafeString(project.year);

  const caseStudyLabel = caseStudyUrl.includes("play.google.com")
    ? "Google Play"
    : caseStudyUrl.includes("apps.apple.com")
      ? "App Store"
      : "Case Study";

  const CaseStudyIcon =
    caseStudyUrl.includes("play.google.com") ||
    caseStudyUrl.includes("apps.apple.com")
      ? ExternalLink
      : Award;

  return (
    <div className={styles.page}>
      {/* Sticky top bar */}
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <button type="button" className={styles.backBtn} onClick={handleBack}>
            <ArrowLeft size={18} />
            Back
          </button>

          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link to="/" className={styles.crumb}>
              <Home size={14} /> Home
            </Link>
            <span className={styles.crumbSep}>/</span>
            <Link to="/portfolio" className={styles.crumb}>
              Portfolio
            </Link>
            <span className={styles.crumbSep}>/</span>
            <span className={styles.crumbCurrent}>{project.title}</span>
          </nav>

          <Link to="/" className={styles.homeCta}>
            <Home size={16} /> Home
          </Link>
        </div>
      </div>

      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.metaRow}>
            {category && (
              <Pill tone="primary">
                <Tag size={12} /> {category}
              </Pill>
            )}
            {year && (
              <Pill>
                <Calendar size={12} /> {year}
              </Pill>
            )}
            {clientName && (
              <Pill>
                <Users size={12} /> {clientName}
              </Pill>
            )}
            {project.duration && (
              <Pill>
                <Clock size={12} /> {project.duration}
              </Pill>
            )}
            {project.team_size && (
              <Pill>
                <Users size={12} /> {project.team_size}
              </Pill>
            )}
          </div>

          <h1 className={styles.title}>{project.title}</h1>

          {project.description && (
            <p className={styles.subtitle}>{project.description}</p>
          )}

          <div className={styles.actions}>
            {primaryLiveUrl && (
              <a
                href={primaryLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
              >
                <ExternalLink size={18} /> Visit Live Site
              </a>
            )}

            {showSeparateDemo && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <Globe size={18} /> View Demo
              </a>
            )}

            {playStoreUrl && (
              <a
                href={playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <ExternalLink size={18} /> Google Play
              </a>
            )}

            {appStoreUrl && (
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <ExternalLink size={18} /> App Store
              </a>
            )}

            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <Github size={18} /> GitHub
              </a>
            )}

            {caseStudyUrl && (
              <a
                href={caseStudyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
              >
                <CaseStudyIcon size={18} /> {caseStudyLabel}
              </a>
            )}
          </div>
        </header>

        {/* Hero image */}
        {heroImg && (
          <div className={styles.heroImage}>
            <img src={heroImg} alt={project.title} loading="lazy" />
          </div>
        )}

        {/* Quick facts */}
        {(project.service_name || project.industry || project.budget) && (
          <section className={styles.factsGrid}>
            {project.service_name && (
              <div className={styles.factCard}>
                <Layers size={18} />
                <div>
                  <span className={styles.factLabel}>Service</span>
                  <span className={styles.factValue}>
                    {project.service_name}
                  </span>
                </div>
              </div>
            )}
            {project.industry && (
              <div className={styles.factCard}>
                <Briefcase size={18} />
                <div>
                  <span className={styles.factLabel}>Industry</span>
                  <span className={styles.factValue}>{project.industry}</span>
                </div>
              </div>
            )}
            {project.budget && (
              <div className={styles.factCard}>
                <Globe size={18} />
                <div>
                  <span className={styles.factLabel}>Budget</span>
                  <span className={styles.factValue}>{project.budget}</span>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Challenge + Solution */}
        {(project.challenge || project.solution) && (
          <section className={styles.twoCol}>
            {project.challenge && (
              <article className={styles.card}>
                <h2 className={styles.cardTitle}>The Challenge</h2>
                <p className={styles.cardBody}>{project.challenge}</p>
              </article>
            )}
            {project.solution && (
              <article className={styles.card}>
                <h2 className={styles.cardTitle}>Our Solution</h2>
                <p className={styles.cardBody}>{project.solution}</p>
              </article>
            )}
          </section>
        )}

        {project.content && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Overview</h2>
            <p className={styles.cardBody}>{project.content}</p>
          </section>
        )}

        {/* Features */}
        {feats.length > 0 && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Key Features</h2>
            <ul className={styles.featureList}>
              {feats.map((f, i) => (
                <li key={i}>
                  <CheckCircle size={16} />
                  <span>{String(f)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Technologies */}
        {techs.length > 0 && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>
              <Code size={20} /> Technologies Used
            </h2>
            <div className={styles.tags}>
              {techs.map((t, i) => (
                <span key={i} className={styles.tag}>
                  {String(t)}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Gallery */}
        {gallery.length > 0 && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Gallery</h2>
            <div className={styles.gallery}>
              {gallery.map((g, i) => (
                <a
                  key={i}
                  href={g}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.galleryItem}
                >
                  <img
                    src={g}
                    alt={`${project.title} ${i + 1}`}
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.cardTitle}>Related Projects</h2>
              <Link to="/portfolio" className={styles.sectionLink}>
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/portfolio/${r.slug || r.id}`}
                  className={styles.relatedCard}
                >
                  <div className={styles.relatedImageWrap}>
                    <img
                      src={
                        toSafeString(r.thumbnail) ||
                        toSafeString(r.thumbnail_url) ||
                        toSafeString(r.image) ||
                        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                      }
                      alt={r.title}
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.relatedBody}>
                    <h3>{r.title}</h3>
                    {r.category && (
                      <span className={styles.relatedMeta}>{r.category}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <FAQ />

        {/* Bottom back actions */}
        <div className={styles.bottomActions}>
          <Link to="/" className={styles.secondaryBtn}>
            <Home size={18} /> Back to Home
          </Link>
          <Link to="/portfolio" className={styles.primaryBtn}>
            <ArrowLeft size={18} /> Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
