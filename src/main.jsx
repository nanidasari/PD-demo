import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import yaml from "js-yaml";
import "./styles.css";

/* ---------- CMS content (unchanged data layer: Decap CMS → content/ → build) ---------- */

const portfolioFiles = import.meta.glob("../content/portfolio/*.md", { eager: true, query: "?raw", import: "default" });
const testimonialFiles = import.meta.glob("../content/testimonials/*.md", { eager: true, query: "?raw", import: "default" });
const teamFiles = import.meta.glob("../content/team/*.md", { eager: true, query: "?raw", import: "default" });
const serviceFiles = import.meta.glob("../content/services/*.md", { eager: true, query: "?raw", import: "default" });
const pageFiles = import.meta.glob("../content/pages/*.yml", { eager: true, query: "?raw", import: "default" });
const settingsFiles = import.meta.glob("../content/settings.yml", { eager: true, query: "?raw", import: "default" });

function parseFrontmatter(raw) {
  const match = raw.match(/^---\s*([\s\S]*?)\s*---\s*([\s\S]*)$/);
  if (!match) return { data: {}, body: raw.trim() };
  return { data: yaml.load(match[1]) || {}, body: match[2].trim() };
}

function loadCollection(files) {
  return Object.values(files).map(parseFrontmatter).map(x => x.data);
}

const portfolio = loadCollection(portfolioFiles).map((p, i) => ({
  title: p.title || `Project ${i + 1}`,
  category: p.category || "Branding",
  tag: p.tag || "Project",
  image: p.image || `/images/project-${(i % 4) + 1}.svg`
}));

const testimonials = loadCollection(testimonialFiles).map(t => ({
  quote: t.quote || "",
  name: t.name || "Client",
  role: t.role || "",
  image: t.image || ""
}));

const team = loadCollection(teamFiles).filter(t => t.enabled !== false).map((t, i) => ({
  name: t.name || `Team Member ${i + 1}`,
  role: t.role || "Designer",
  bio: t.bio || "",
  image: t.image || ""
}));

const services = loadCollection(serviceFiles).filter(s => s.enabled !== false).map((s, i) => ({
  number: s.number || String(i + 1).padStart(2, "0"),
  title: s.title || "Service",
  description: s.description || "",
  icon: s.icon || "branding"
}));

const home = yaml.load(pageFiles["../content/pages/home.yml"] || "") || {};
const about = yaml.load(pageFiles["../content/pages/about.yml"] || "") || {};
const settings = yaml.load(settingsFiles["../content/settings.yml"] || "") || {};

const contentData = { portfolio, testimonials, services, team, home, about, settings };
function useContent(cms) {
  return cms || contentData;
}

/* ---------- helpers ---------- */

const FALLBACK_EMAIL = "hello@pixcelstudio.com";

function splitTail(text, count) {
  const words = text.split(" ");
  return [words.slice(0, -count).join(" "), words.slice(-count).join(" ")];
}

function useHashRoute() {
  const getRoute = () => {
    const raw = window.location.hash.replace(/^#/, "") || "/";
    return raw.split("?")[0] || "/";
  };
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  return route;
}

function Link({ to, children, className = "", onClick, ...props }) {
  return (
    <a href={`#${to}`} className={className} onClick={onClick} {...props}>
      {children}
    </a>
  );
}

function NavLink({ to, end, children, className = "", onClick, ...props }) {
  const current = (window.location.hash.replace(/^#/, "") || "/").split("?")[0];
  const active = current === to;
  return (
    <a href={`#${to}`} className={`${className} ${active ? "active" : ""}`.trim()} onClick={onClick} {...props}>
      {children}
    </a>
  );
}

const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 13L13 3M13 3H5M13 3V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);

const ArrowRight = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 8H14M14 8L9 3M14 8L9 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
  </svg>
);

/* ---------- chrome ---------- */

function Header({ cms } = {}) {
  const { settings: siteSettings } = useContent(cms);
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)} aria-label="Pixcel Studio home">
          <img src="./pixcel-logo.png" alt="" className="nav-logo-img" />
          <span className="logo-wordmark">Pixcel<span>Studio</span></span>
        </Link>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/work" onClick={() => setOpen(false)}>Work</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          <a className="nav-cta" href={`mailto:${siteSettings.email || FALLBACK_EMAIL}`} onClick={() => setOpen(false)}>
            Start a project
          </a>
        </nav>
      </div>
    </header>
  );
}

function Footer({ cms } = {}) {
  const { settings: siteSettings } = useContent(cms);
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div>
            <div className="footer-brand">{siteSettings.studio_name || "Pixcel Studios"}</div>
            <p>{siteSettings.footer_line || "Brand worlds, packaging and social systems for ambitious ideas."}</p>
          </div>
          <div className="footer-links">
            <a href={siteSettings.instagram || "https://www.instagram.com/"} target="_blank" rel="noreferrer">Instagram</a>
            <a href={siteSettings.behance || "https://www.behance.net/"} target="_blank" rel="noreferrer">Behance</a>
            <a href={siteSettings.linkedin || "https://www.linkedin.com/"} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={`mailto:${siteSettings.email || FALLBACK_EMAIL}`}>Email</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {siteSettings.studio_name || "Pixcel Studios"}</span>
          <span>{siteSettings.email || FALLBACK_EMAIL}</span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- home ---------- */

function Home({ cms } = {}) {
  const { home: pageHome, settings: siteSettings, services: siteServices, portfolio: sitePortfolio, testimonials: siteTestimonials } = useContent(cms);
  const email = siteSettings.email || FALLBACK_EMAIL;
  const heroTitle = pageHome.hero_title || "Design that moves people.";
  const [heroHead, heroTail] = splitTail(heroTitle, 2);
  const statement = pageHome.statement || "Good design gets attention. Great design gets remembered.";
  const [statementHead, ...statementRest] = statement.split(". ");
  const ctaTitle = pageHome.cta_title || "Let's make something impossible to ignore.";
  const [ctaHead, ctaTail] = (() => {
    const w = ctaTitle.split(" ");
    return [w.slice(0, 2).join(" "), w.slice(2).join(" ")];
  })();
  const heroProject = sitePortfolio[0];

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <div className="hero-meta">
          <span>{pageHome.hero_eyebrow || "Independent creative studio · India"}</span>
          <span>Branding — Packaging — Social</span>
        </div>
        <h1 className="hero-title">
          {heroHead} <em>{heroTail}</em>
        </h1>
        <div className="hero-row">
          <p className="hero-sub">
            {pageHome.hero_description || "We build bold identities, tactile packaging and scroll-stopping social worlds for brands ready to be remembered."}
          </p>
          <div className="hero-actions">
            <Link className="btn primary" to="/work">
              View selected work <ArrowRight size={16} />
            </Link>
            <a className="btn ghost" href={`mailto:${email}`}>Tell us your idea</a>
          </div>
        </div>
        {heroProject && (
          <Link to="/work" className="hero-feature" aria-label={`Featured: ${heroProject.title}`}>
            <img src={heroProject.image} alt={heroProject.title} />
            <div className="caption">
              <span>{heroProject.category}</span>
              <span>{heroProject.title}</span>
            </div>
          </Link>
        )}
      </section>

      {/* Studio photo: designer seen from behind */}
      <figure className="studio-shot">
        <div className="frame">
          <img
            src="./uploads/designer-studio.jpg"
            alt="Graphic designer working at a desk in the studio, seen from behind"
            loading="lazy"
            onError={e => e.currentTarget.closest(".studio-shot").classList.add("no-img")}
          />
        </div>
        <figcaption><span>In the studio</span><span>Pixcel Studios</span></figcaption>
      </figure>

      {/* Disciplines strip */}
      <section className="strip" aria-label="Disciplines">
        <ul>
          {siteServices.map(s => <li key={`${s.number}-${s.title}`}>{s.title}</li>)}
        </ul>
      </section>

      {/* Services */}
      <section className="section">
        <div className="section-head">
          <div>
            <span className="kicker">01 — What we do</span>
            <h2>A small studio<br /><em>with a wide range.</em></h2>
          </div>
          <p>Strategy, design and production handled in one place, so the brand stays consistent from logo to packaging to every post.</p>
        </div>
        <ol className="services-list">
          {siteServices.map(s => (
            <li className="service-row" key={`${s.number}-${s.title}`}>
              <span className="service-num">{s.number}</span>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <a href={`mailto:${email}`} aria-label={`Enquire about ${s.title}`}><Arrow /></a>
            </li>
          ))}
        </ol>
      </section>

      {/* Selected work */}
      <section className="section">
        <div className="section-head">
          <div>
            <span className="kicker">02 — Selected work</span>
            <h2>Recent projects</h2>
          </div>
          <Link className="text-link" to="/work">All work <ArrowRight size={15} /></Link>
        </div>
        <div className="work-grid">
          {sitePortfolio.slice(0, 3).map((p, i) => (
            <Link to="/work" className={`work-item w${i}`} key={`${p.title}-${i}`}>
              <div className="work-img"><img src={p.image} alt={p.title} loading="lazy" /></div>
              <div className="work-meta">
                <h3>{p.title}</h3>
                <span>{p.category} · {p.tag}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Statement */}
      <section className="statement">
        <span className="kicker">03 — Point of view</span>
        <p>
          {statementHead}.{" "}
          <em>{statementRest.join(". ")}</em>
        </p>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="section-head">
          <div>
            <span className="kicker">04 — Kind words</span>
            <h2>From people<br /><em>we've worked with.</em></h2>
          </div>
        </div>
        <div className="quotes">
          {siteTestimonials.map((t, i) => (
            <figure className="quote" key={`${t.name}-${i}`}>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                {t.image && <img src={t.image} alt="" />}
                <span><strong>{t.name}</strong><small>{t.role}</small></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <span className="kicker">Have a project?</span>
        <h2>{ctaHead} <em>{ctaTail}</em></h2>
        <a className="cta-mail" href={`mailto:${email}`}>
          {email} <Arrow size={20} />
        </a>
      </section>
    </main>
  );
}

/* ---------- work ---------- */

function Work({ cms } = {}) {
  const { portfolio: sitePortfolio } = useContent(cms);
  const [filter, setFilter] = useState("All");
  const filters = ["All", ...Array.from(new Set(sitePortfolio.map(p => p.category).filter(Boolean)))];
  const list = filter === "All" ? sitePortfolio : sitePortfolio.filter(p => p.category === filter);
  return (
    <main className="inner-page">
      <section className="page-hero">
        <span className="kicker">Work</span>
        <h1>Selected <em>projects.</em></h1>
        <p>Identity, packaging and social design for founders and teams.</p>
      </section>
      <section className="section">
        <div className="filters" role="tablist">
          {filters.map(f => (
            <button className={filter === f ? "active" : ""} onClick={() => setFilter(f)} key={f}>{f}</button>
          ))}
        </div>
        <div className="portfolio-grid">
          {list.map((p, i) => (
            <article className="portfolio-item" key={`${p.title}-${i}`}>
              <div className="work-img"><img src={p.image} alt={p.title} loading="lazy" /></div>
              <div className="work-meta">
                <h3>{p.title}</h3>
                <span>{p.category} · {p.tag}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

/* ---------- about ---------- */

function About({ cms } = {}) {
  const { about: pageAbout, settings: siteSettings, team: siteTeam } = useContent(cms);
  const email = siteSettings.email || FALLBACK_EMAIL;
  const founderName = pageAbout.founder_name || "Founder";
  return (
    <main className="inner-page">
      <section className="page-hero">
        <span className="kicker">{pageAbout.eyebrow || "About"}</span>
        <h1>{pageAbout.title || "Built for brands with something to say."}</h1>
        <p>{pageAbout.intro || "Pixcel Studios is an independent graphic design practice focused on clear, expressive visual identities."}</p>
      </section>

      <section className="section about-layout">
        <div className="about-photo">
          {pageAbout.founder_photo ? <img src={pageAbout.founder_photo} alt={founderName} /> : <span>PX</span>}
        </div>
        <div className="about-copy">
          <span className="kicker">The studio</span>
          <h2>{pageAbout.studio_heading || "Strategy in one hand. Play in the other."}</h2>
          <p>{pageAbout.paragraph_1}</p>
          <p>{pageAbout.paragraph_2}</p>
          <a className="text-link" href={`mailto:${email}`}>Start a conversation <ArrowRight size={15} /></a>
        </div>
      </section>

      <section className="section founder">
        <div>
          <span className="kicker">The founder</span>
          <h2>{founderName}</h2>
          <p>{pageAbout.founder_bio}</p>
          <small className="founder-role">{pageAbout.founder_role}</small>
        </div>
      </section>

      {siteTeam.length > 0 && (
        <section className="section">
          <div className="section-head">
            <div>
              <span className="kicker">The team</span>
              <h2>People behind <em>the work.</em></h2>
            </div>
          </div>
          <div className="team-grid">
            {siteTeam.map((member, i) => (
              <article className="team-card" key={`${member.name}-${i}`}>
                <div className="team-img">
                  {member.image ? <img src={member.image} alt={member.name} /> : <span>PX</span>}
                </div>
                <strong>{member.name}</strong>
                <small>{member.role}</small>
                {member.bio && <p>{member.bio}</p>}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

/* ---------- app ---------- */

function App({ cms = null }) {
  const route = useHashRoute();
  let page = <Home cms={cms} />;
  if (route === "/work") page = <Work cms={cms} />;
  else if (route === "/about") page = <About cms={cms} />;

  return (
    <>
      <Header cms={cms} />
      {page}
      <Footer cms={cms} />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
