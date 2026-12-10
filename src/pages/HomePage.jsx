import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Download,
  GraduationCap,
  Mail,
  Menu,
  MapPin,
  Moon,
  Phone,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import profilePhoto from "../assets/profile-photo.jpeg";
import usePortfolio from "../hooks/usePortfolio.js";
import { submitContactMessage } from "../services/messageService.js";

const navigation = [
  ["Home", "#top"],
  ["About Me", "#about"],
  ["Projects", "#projects"],
  ["Skills", "#skills"],
  ["Experience", "#experience"],
  ["Education", "#education"],
  ["Recognition", "#recognition"],
  ["Contact", "#contact"],
];

function getIntroduction(about) {
  const firstSentence = about.trim().match(/^[\s\S]*?[.!?](?:\s|$)/);
  return firstSentence ? firstSentence[0].trim() : about;
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getDateRange(startDate, endDate) {
  const startYear = startDate?.slice(0, 4);
  const endYear = endDate?.slice(0, 4);

  if (startYear && endYear) {
    return `${startYear} – ${endYear}`;
  }

  return startYear || endYear || null;
}

function LoadingState() {
  return (
    <main className="portfolio-state" aria-live="polite" aria-busy="true">
      <span className="status-dot" aria-hidden="true" />
      <p className="eyebrow">Portfolio</p>
      <h1>Loading portfolio</h1>
      <p>Published portfolio content is being retrieved.</p>
    </main>
  );
}

function ErrorState({ error, retry }) {
  return (
    <main className="portfolio-state" role="alert">
      <p className="eyebrow">Portfolio unavailable</p>
      <h1>We could not load the portfolio.</h1>
      <p>{error}</p>
      <button className="button button-primary" type="button" onClick={retry}>
        Try again <ArrowDownRight size={17} aria-hidden="true" />
      </button>
    </main>
  );
}

function EmptySection({ icon, title, description, compact = false }) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      compact={compact}
    />
  );
}

function ExperienceSection({ experience }) {
  return (
    <section
      className="content-section section-shell section-bordered"
      id="experience"
    >
      <SectionHeading index="02" title="Experience" />
      {experience.length ? (
        <div className="experience-list">
          {experience.map((item) => {
            const hasDetails =
              item.responsibilities.length > 0 || item.achievements.length > 0;

            return (
              <article className="experience-card" key={item.id}>
                <div className="experience-period">
                  <span className="status-dot" aria-hidden="true" />
                  <span>{item.duration}</span>
                </div>
                <div className="experience-details">
                  <p className="eyebrow">
                    {item.is_current ? "Current role" : "Experience"}
                  </p>
                  <h3>{item.position}</h3>
                  <p>{item.organization}</p>
                  {hasDetails ? (
                    <div className="experience-points">
                      {item.responsibilities.length > 0 && (
                        <ul>
                          {item.responsibilities.map((responsibility) => (
                            <li key={responsibility}>{responsibility}</li>
                          ))}
                        </ul>
                      )}
                      {item.achievements.length > 0 && (
                        <ul>
                          {item.achievements.map((achievement) => (
                            <li key={achievement}>{achievement}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <p className="muted-copy">
                      Responsibilities and achievements have not been provided.
                    </p>
                  )}
                </div>
                <span className="experience-arrow" aria-hidden="true">
                  <ArrowDownRight size={20} />
                </span>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptySection
          icon={<ArrowDownRight size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="Experience not added"
          description="Published experience details will appear here."
        />
      )}
    </section>
  );
}

function SkillsSection({ skills }) {
  const groups = skills.reduce((result, skill) => {
    const category = skill.category.trim() || "Uncategorized";
    result[category] = result[category] || [];
    result[category].push(skill);
    return result;
  }, {});

  return (
    <section
      className="content-section section-shell section-bordered"
      id="skills"
    >
      <SectionHeading index="03" title="Skills" />
      {skills.length ? (
        <div className="skill-groups">
          {Object.entries(groups).map(([category, items]) => (
            <div className="skill-group" key={category}>
              <h3>{category}</h3>
              <div className="skill-tags">
                {items.map((skill) => (
                  <span className="skill-tag" key={skill.id}>
                    {skill.name}
                  </span>
                ))}
              </div>
              {items.some((skill) => skill.description) && (
                <ul className="skill-descriptions">
                  {items
                    .filter((skill) => skill.description)
                    .map((skill) => (
                      <li key={skill.id}>
                        <strong>{skill.name}:</strong> {skill.description}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptySection
          icon={<span className="empty-symbol">+</span>}
          title="Skills will appear here"
          description="No published skills have been added yet."
        />
      )}
    </section>
  );
}

function ProjectsSection({ projects }) {
  return (
    <section
      className="content-section section-shell section-bordered"
      id="projects"
    >
      <SectionHeading index="04" title="Selected work" />
      {projects.length ? (
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.id}>
              {project.image_url ? (
                <img
                  className="project-image"
                  src={project.image_url}
                  alt={project.title}
                  loading="lazy"
                />
              ) : (
                <div className="project-image project-image-empty" aria-hidden="true">
                  <ArrowDownRight size={28} strokeWidth={1} />
                </div>
              )}
              <div className="project-content">
                <div className="project-title-row">
                  <h3>{project.title}</h3>
                  {project.is_featured && (
                    <span className="featured-label">Featured</span>
                  )}
                </div>
                <p>{project.description}</p>
                {project.technologies.length > 0 && (
                  <ul className="technology-list" aria-label="Technologies used">
                    {project.technologies.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                )}
                {(project.live_url || project.github_url) && (
                  <div className="project-links">
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Live project <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        GitHub <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptySection
          icon={<ArrowDownRight size={20} strokeWidth={1.5} aria-hidden="true" />}
          title="Projects coming soon"
          description="There are no published projects to showcase yet."
        />
      )}
    </section>
  );
}

function EducationSection({ education }) {
  return (
    <section
      className="content-section section-shell section-bordered"
      id="education"
    >
      <SectionHeading index="05" title="Education" />
      {education.length ? (
        <div className="education-list">
          {education.map((item) => (
            <article className="education-card" key={item.id}>
              <div className="split-empty-icon">
                <GraduationCap size={22} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <div>
                <h3>{item.qualification}</h3>
                <p className="education-institution">{item.institution}</p>
                {item.field_of_study && <p>{item.field_of_study}</p>}
                {getDateRange(item.start_date, item.end_date) && (
                  <p className="muted-copy">
                    {getDateRange(item.start_date, item.end_date)}
                  </p>
                )}
                {item.description && <p>{item.description}</p>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptySection
          icon={<GraduationCap size={22} strokeWidth={1.5} aria-hidden="true" />}
          title="Education details not added"
          description="No published qualifications are available."
        />
      )}
    </section>
  );
}

function RecognitionSection({ certifications }) {
  const qualifications = certifications.filter(
    (item) => item.kind === "certification" || item.kind === "training",
  );
  const achievements = certifications.filter(
    (item) => item.kind === "achievement",
  );

  return (
    <section
      className="content-section section-shell section-bordered"
      id="recognition"
    >
      <SectionHeading index="06" title="Recognition" />
      <div className="recognition-grid">
        <div className="recognition-column">
          <h3 className="recognition-label">Certifications &amp; training</h3>
          {qualifications.length ? (
            qualifications.map((item) => (
              <article className="recognition-card" key={item.id}>
                <h4>{item.title}</h4>
                {item.issuer && <p>{item.issuer}</p>}
                {item.issued_on && (
                  <p className="muted-copy">{item.issued_on.slice(0, 4)}</p>
                )}
                {item.description && <p>{item.description}</p>}
                {item.credential_url && (
                  <a
                    href={item.credential_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View credential{" "}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))
          ) : (
            <EmptySection
              icon={<Award size={21} strokeWidth={1.5} aria-hidden="true" />}
              title="No certifications added"
              description="Published certifications and training will appear here."
              compact
            />
          )}
        </div>
        <div className="recognition-column">
          <h3 className="recognition-label">Achievements</h3>
          {achievements.length ? (
            achievements.map((item) => (
              <article className="recognition-card" key={item.id}>
                <h4>{item.title}</h4>
                {item.issuer && <p>{item.issuer}</p>}
                {item.issued_on && (
                  <p className="muted-copy">{item.issued_on.slice(0, 4)}</p>
                )}
                {item.description && <p>{item.description}</p>}
              </article>
            ))
          ) : (
            <EmptySection
              icon={<Sparkles size={20} strokeWidth={1.5} aria-hidden="true" />}
              title="No achievements added"
              description="Published achievements will appear here."
              compact
            />
          )}
        </div>
      </div>
    </section>
  );
}

function ContactForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      await submitContactMessage(values);
      setValues({ name: "", email: "", subject: "", message: "" });
      setSuccess("Thanks for reaching out. Your message has been received.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your message could not be sent. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateValue(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-grid">
        <label>
          <span>Your name</span>
          <input
            name="name"
            autoComplete="name"
            maxLength={120}
            value={values.name}
            onChange={updateValue}
            required
          />
        </label>
        <label>
          <span>Email address</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            value={values.email}
            onChange={updateValue}
            required
          />
        </label>
        <label className="contact-form-wide">
          <span>Subject (optional)</span>
          <input
            name="subject"
            maxLength={200}
            value={values.subject}
            onChange={updateValue}
          />
        </label>
        <label className="contact-form-wide">
          <span>Message</span>
          <textarea
            name="message"
            rows={5}
            minLength={10}
            maxLength={5000}
            value={values.message}
            onChange={updateValue}
            required
          />
        </label>
      </div>
      {error && <p className="contact-form-error" role="alert">{error}</p>}
      {success && <p className="contact-form-success" role="status">{success}</p>}
      <button className="button button-primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export default function HomePage() {
  const { portfolio, error, isLoading, retry } = usePortfolio();
  const reduceMotion = useReducedMotion();
  const [theme, setTheme] = useState(
    () =>
      window.localStorage.getItem("portfolio-theme") === "light"
        ? "light"
        : "dark",
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const profileForMetadata = portfolio?.profile;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f7f8f5" : "#111312");
    window.localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function closeMenuOnEscape(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", closeMenuOnEscape);
    return () => window.removeEventListener("keydown", closeMenuOnEscape);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!profileForMetadata) {
      return undefined;
    }

    const previousTitle = document.title;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionMeta?.content;

    document.title = `${profileForMetadata.full_name} | ${profileForMetadata.professional_title}`;
    if (descriptionMeta) {
      descriptionMeta.content = profileForMetadata.about;
    }

    return () => {
      document.title = previousTitle;
      if (descriptionMeta && previousDescription !== undefined) {
        descriptionMeta.content = previousDescription;
      }
    };
  }, [
    profileForMetadata?.about,
    profileForMetadata?.full_name,
    profileForMetadata?.professional_title,
  ]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} retry={retry} />;
  }

  const {
    profile,
    experience,
    skills,
    projects,
    education,
    certifications,
    socialLinks,
  } = portfolio;
  const initials = getInitials(profile.full_name);
  const portraitImage = profile.profileImageUrl || profilePhoto;
  const nameParts = profile.full_name.trim().split(/\s+/);
  const firstLine = nameParts.slice(0, -1).join(" ") || nameParts[0];
  const lastLine = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
  const currentRole = experience.find((item) => item.is_current) || experience[0];
  const experienceDuration = currentRole?.duration || "Not added yet";
  const organization = currentRole?.organization || "Not added yet";
  const phoneHref = profile.phone.replace(/[^\d+]/g, "");

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a
            className="brand"
            href="#top"
            aria-label={`${profile.full_name} home`}
          >
            <span className="brand-mark">{initials}</span>
            <span className="brand-name">{profile.full_name}</span>
          </a>
          <nav
            id="primary-navigation"
            className={`main-nav${isMenuOpen ? " is-open" : ""}`}
            aria-label="Main navigation"
          >
            {navigation.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setIsMenuOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="theme-toggle"
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-pressed={theme === "light"}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun size={17} aria-hidden="true" />
              ) : (
                <Moon size={17} aria-hidden="true" />
              )}
              <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            </button>
            <button
              className="mobile-menu-button"
              type="button"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              aria-controls="primary-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="hero section-shell" id="top" aria-labelledby="hero-title">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="eyebrow">
              <span className="status-dot" aria-hidden="true" />
              {profile.professional_title}
            </p>
            <h1 id="hero-title">
              {firstLine}
              {lastLine && (
                <>
                  <br />
                  <span>{lastLine}</span>
                </>
              )}
            </h1>
            <p className="hero-intro">{getIntroduction(profile.about)}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">
                View my work <ArrowDownRight size={17} aria-hidden="true" />
              </a>
              <a className="button button-secondary" href="#contact">
                Contact me <ArrowDown size={16} aria-hidden="true" />
              </a>
              {profile.cvUrl && (
                <a
                  className="button button-secondary"
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download CV <Download size={16} aria-hidden="true" />
                </a>
              )}
            </div>
            {!profile.cvUrl && (
              <p className="availability-note">
                A CV is not available for download yet.
              </p>
            )}
          </motion.div>

          <div
            className="hero-portrait"
            aria-label={`Profile photo of ${profile.full_name}`}
          >
            <div className="portrait-frame">
              <img
                className="portrait-image"
                src={portraitImage}
                alt={`Portrait of ${profile.full_name}`}
              />
              <div className="portrait-caption">
                <span className="caption-label">CURRENT ROLE</span>
                <strong>{currentRole?.position || profile.professional_title}</strong>
                <span>{organization}</span>
              </div>
            </div>
            <span className="portrait-index" aria-hidden="true">
              01 / 01
            </span>
          </div>

          <a className="scroll-cue" href="#about">
            Scroll to explore <ArrowDown size={14} aria-hidden="true" />
          </a>
        </section>

        <section className="content-section section-shell" id="about">
          <SectionHeading index="01" title="A little about me" />
          <div className="about-grid">
            <p className="about-lead">{profile.about}</p>
            <div className="profile-facts" aria-label="Profile details">
              <div className="fact">
                <span>Based in</span>
                <strong>{profile.address || "Not provided"}</strong>
              </div>
              <div className="fact">
                <span>Experience</span>
                <strong>{experienceDuration}</strong>
              </div>
              <div className="fact">
                <span>Organization</span>
                <strong>{organization}</strong>
              </div>
            </div>
          </div>
        </section>

        <ExperienceSection experience={experience} />
        <SkillsSection skills={skills} />
        <ProjectsSection projects={projects} />
        <EducationSection education={education} />
        <RecognitionSection certifications={certifications} />

        <section
          className="contact-section section-shell section-bordered"
          id="contact"
        >
          <SectionHeading index="07" title="Get in touch" />
          <div className="contact-grid">
            <div className="contact-intro">
              <h3>Let&apos;s make learning more meaningful.</h3>
              <p>
                For professional inquiries, please reach out using the contact
                details below.
              </p>
              <div className="contact-note">
                <span className="status-dot" aria-hidden="true" />
                <span>
                  Send a message using the form, or contact me directly.
                </span>
              </div>
            </div>
            <address className="contact-details">
              {profile.email && (
                <a href={`mailto:${profile.email}`}>
                  <span className="contact-icon">
                    <Mail size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <small>Email</small>
                    <strong>{profile.email}</strong>
                  </span>
                  <ArrowDownRight size={17} aria-hidden="true" />
                </a>
              )}
              {phoneHref && (
                <a href={`tel:${phoneHref}`}>
                  <span className="contact-icon">
                    <Phone size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <small>Phone</small>
                    <strong>{profile.phone}</strong>
                  </span>
                  <ArrowDownRight size={17} aria-hidden="true" />
                </a>
              )}
              {profile.address && (
                <div className="contact-address">
                  <span className="contact-icon">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <small>Address</small>
                    <strong>{profile.address}</strong>
                  </span>
                </div>
              )}
              {!profile.email && !phoneHref && !profile.address && (
                <EmptySection
                  icon={<Mail size={18} aria-hidden="true" />}
                  title="Contact details not added"
                  description="No public contact details are available."
                  compact
                />
              )}
            </address>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <a className="brand" href="#top" aria-label="Back to top">
              <span className="brand-mark">{initials}</span>
              <span className="brand-name">{profile.full_name}</span>
            </a>
            <p>{profile.professional_title}</p>
          </div>
          <nav className="footer-nav" aria-label="Footer navigation">
            {navigation.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="footer-actions">
            {socialLinks.length > 0 && (
              <nav className="social-links" aria-label="Social media">
                {socialLinks.map((link) => (
                  <a
                    href={link.url}
                    key={link.label}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ))}
              </nav>
            )}
            <a className="back-to-top" href="#top">
              Back to top <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
          <a className="footer-admin-link" href="/admin/login">
            Admin dashboard
          </a>
          <p className="copyright">
            © {new Date().getFullYear()} {profile.full_name}
          </p>
        </div>
      </footer>
    </>
  );
}
