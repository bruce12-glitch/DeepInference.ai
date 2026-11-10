import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
} from "lucide-react";
import { Brand } from "./components/Brand";
import { SiteHeader } from "./components/SiteHeader";
import { ContactDialog } from "./components/ContactDialog";
import { CacheLab } from "./components/CacheLab";
import { OptimizationFocus } from "./components/OptimizationFocus";
import { ThreeRiverLandscape } from "./components/ThreeRiverLandscape";
import { IsoquantEngineeringSection } from "./components/IsoquantEngineeringSection";
import { ThreeDotMatrixWordmark } from "./components/ThreeDotMatrixWordmark";
import { CustomCursor } from "./components/CustomCursor";

const ENGAGEMENT = [
  {
    title: "Establish the baseline.",
    description:
      "Start with your models, hardware, request mix, and latency targets. Agree on the workload and the result that would make a change worthwhile.",
    output: "Workload profile and success criteria",
  },
  {
    title: "Evaluate the changes.",
    description:
      "Compare targeted optimizations against the baseline. Keep model quality, memory use, and performance under load in the same conversation.",
    output: "Matched evaluation and tradeoffs",
  },
  {
    title: "Choose what to deploy.",
    description:
      "Review the evidence with your engineering team. Decide which changes to adopt and how to integrate and monitor them in production.",
    output: "Integration and monitoring plan",
  },
];

const QUESTIONS = [
  {
    question: "What should we bring to a first conversation?",
    answer:
      "Your model, GPU setup, serving engine, typical input and output lengths, and the constraint you want to improve. A latency target or memory limit gives us a concrete place to start.",
  },
  {
    question: "Will we need to change our infrastructure?",
    answer:
      "We begin with the stack you already run. Integration requirements depend on the model, hardware, serving engine, and optimization being evaluated. Those requirements belong in the scope of the pilot.",
  },
  {
    question: "How is improvement measured?",
    answer:
      "Use a matched workload and hardware configuration. Compare time to first token, time between tokens, throughput, peak GPU memory, and output quality. Agree on the success criteria before testing.",
  },
];

export default function App() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const engagementSectionRef = useRef<HTMLElement>(null);
  const companySectionRef = useRef<HTMLElement>(null);
  const [contactTopic, setContactTopic] = useState("Inference optimization");
  const [waterActive, setWaterActive] = useState(false);
  const [engagementRevealed, setEngagementRevealed] = useState(false);
  const [companyRevealed, setCompanyRevealed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setEngagementRevealed(true);
      setCompanyRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === engagementSectionRef.current) {
            setEngagementRevealed(true);
            observer.unobserve(entry.target);
          } else if (entry.target === companySectionRef.current) {
            setCompanyRevealed(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -6% 0px",
      },
    );

    if (engagementSectionRef.current) {
      observer.observe(engagementSectionRef.current);
    }
    if (companySectionRef.current) {
      observer.observe(companySectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  function openContact(topic = "Inference optimization") {
    setContactTopic(topic);
    dialogRef.current?.showModal();
  }

  return (
    <div
      className={`site ${waterActive ? "site--water-active" : ""}`}
      id="top"
    >
      <CustomCursor />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader onContact={() => openContact()} />
      <main id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <ThreeRiverLandscape
            onRippleEnergyChange={(_energy, active) => setWaterActive(active)}
          />
          <div className="hero__scrim" aria-hidden="true" />
          <div className="hero__shell shell">
            <div className="hero__copy">
              <p className="eyebrow mono">00 / INFERENCE OPTIMIZATION</p>
              <h1 id="hero-title">
                Ultra-fast inference
                <br />
                optimized for your workload.
              </h1>
              <p className="hero__description">
                DeepInference helps AI companies improve latency, memory use, and
                serving capacity. Built around your models, your workload, and the
                infrastructure you already run.
              </p>
              <div className="hero__actions">
                <button
                  className="button button--primary button--ripple-glow mono"
                  onClick={() => openContact()}
                  data-testid="hero-primary-cta"
                >
                  TALK TO US <ArrowRight size={14} aria-hidden="true" />
                </button>
                <a
                  className="button button--secondary button--ripple-glow mono"
                  href="#isoquant-engineering"
                  data-testid="hero-secondary-cta"
                >
                  EXPLORE OUR WORK
                </a>
              </div>
              <p className="hero__footnote mono">
                LLM SERVING · GPU MEMORY · PERFORMANCE ENGINEERING
              </p>
            </div>
          </div>
        </section>

        <div className="audience-strip shell">
          <span className="eyebrow mono">FOR TEAMS BUILDING WITH AI</span>
          <span>Model builders</span>
          <span>AI platforms</span>
          <span>Enterprise AI</span>
        </div>

        <IsoquantEngineeringSection onContact={openContact} />

        <section
          className="section shell expertise"
          id="solutions"
          aria-labelledby="solutions-title"
        >
          <div className="section-heading">
            <p className="eyebrow mono">01 / OUR FOCUS</p>
            <div className="section-heading__row">
              <h2 id="solutions-title">
                Improve the way
                <br />
                your models run.
              </h2>
              <p>
                Start where your system is constrained. We look at how prompts
                are processed, how memory is used, and how requests share
                compute.
              </p>
            </div>
          </div>
          <OptimizationFocus onContact={openContact} />
        </section>

        <section
          ref={engagementSectionRef}
          className={`engagement-section scroll-reveal-section ${engagementRevealed ? "is-revealed" : ""}`}
          id="approach"
          aria-labelledby="approach-title"
          data-testid="engagement-section"
        >
          <div className="shell section">
            <div className="section-heading reveal-item" data-reveal-step="0">
              <p className="eyebrow mono">02 / WORKING TOGETHER</p>
              <div className="section-heading__row">
                <h2 id="approach-title">
                  Your workload.
                  <br />A concrete plan.
                </h2>
                <p>
                  A focused engagement starts with a measurable goal and ends
                  with a decision your engineering team can act on.
                </p>
              </div>
            </div>
            <div className="engagement-grid">
              {ENGAGEMENT.map((step, index) => (
                <article
                  className="engagement-step reveal-item"
                  data-reveal-step={String(index + 1)}
                  key={step.title}
                >
                  <div className="engagement-step__index mono">
                    <span>0{index + 1} / STEP</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <div className="engagement-step__output">
                    <span className="eyebrow mono">DELIVERABLE</span>
                    <span>{step.output}</span>
                  </div>
                </article>
              ))}
            </div>
            <button
              className="text-link engagement-link reveal-item"
              data-reveal-step="4"
              onClick={() => openContact("A workload assessment")}
            >
              Discuss your deployment{" "}
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </section>

        <section
          ref={companySectionRef}
          className={`section shell company-section scroll-reveal-section ${companyRevealed ? "is-revealed" : ""}`}
          id="company"
          aria-labelledby="company-title"
          data-testid="company-section"
        >
          <div className="company-heading reveal-item" data-reveal-step="0">
            <p className="eyebrow mono">03 / THE COMPANY</p>
            <Brand compact />
          </div>
          <div className="company-copy">
            <h2 id="company-title" className="reveal-item" data-reveal-step="1">
              We’re building DeepInference
              <br />
              for the teams running AI.
            </h2>
            <p className="reveal-item" data-reveal-step="2">
              As models become more capable, the systems serving them have more
              work to do. Long context consumes memory. Concurrent traffic puts
              pressure on scheduling. Every deployment has its own tradeoffs.
            </p>
            <p className="reveal-item" data-reveal-step="3">
              DeepInference is building inference optimization for AI companies,
              model builders, and infrastructure teams. Our focus is practical
              performance engineering, starting with the stack you already have.
            </p>
            <button
              className="text-link reveal-item"
              data-reveal-step="4"
              onClick={() => openContact("Working together")}
            >
              Meet the team <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </div>
        </section>

        <section
          className="resources-section"
          id="platform"
          aria-labelledby="resources-title"
        >
          <div className="shell section">
            <div className="section-heading section-heading--compact">
              <p className="eyebrow mono">04 / RESOURCES</p>
              <div className="section-heading__row">
                <h2 id="resources-title">A closer look at inference.</h2>
                <p>
                  A practical calculator and primary sources for the engineering
                  decisions behind a deployment.
                </p>
              </div>
            </div>
            <details className="resource-disclosure">
              <summary>
                <span>
                  <span className="eyebrow mono">INTERACTIVE TOOL</span>
                  <span className="resource-title">
                    KV cache memory calculator.
                  </span>
                  <span className="resource-description">
                    Estimate memory from model geometry, context, and
                    concurrency.
                  </span>
                </span>
                <Plus size={20} aria-hidden="true" />
              </summary>
              <div className="resource-disclosure__body">
                <CacheLab />
              </div>
            </details>
            <details className="resource-disclosure benchmark-reference">
              <summary>
                <span>
                  <span className="eyebrow mono">EXTERNAL BENCHMARK · ISOQUANT</span>
                  <span className="resource-title">
                    GLM-5.3-Flash public API performance.
                  </span>
                  <span className="resource-description">
                    Published provider figures, viewed 9 November 2026.
                  </span>
                </span>
                <Plus size={20} aria-hidden="true" />
              </summary>
              <div className="benchmark-reference__body">
                <p className="reference-source">
                  Isoquant reports the following p50 results for its
                  GLM-5.3-Flash API.
                </p>
                <dl className="reference-metrics">
                  <div>
                    <dt className="mono">TIME TO FIRST TOKEN</dt>
                    <dd>
                      452 <span>ms</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="mono">END-TO-END LATENCY</dt>
                    <dd>
                      2.3 <span>sec</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="mono">OUTPUT THROUGHPUT</dt>
                    <dd>
                      158.9 <span>tok/s</span>
                    </dd>
                  </div>
                </dl>
                <a
                  className="text-link"
                  href="https://isoquant.ai/#public-api-performance"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Isoquant’s published results{" "}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </details>
            <div className="reading-links">
              <a
                href="https://docs.vllm.ai/en/latest/configuration/optimization/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="eyebrow mono">VLLM DOCUMENTATION</span>
                <span>
                  Optimization and tuning{" "}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </a>
              <a
                href="https://vllm-project.github.io/2025/09/05/anatomy-of-vllm.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="eyebrow mono">VLLM ENGINEERING</span>
                <span>
                  Inside an inference serving system{" "}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>
        </section>

        <section
          className="section shell faq-layout"
          aria-labelledby="faq-title"
        >
          <div>
            <p className="eyebrow mono">05 / BEFORE WE BEGIN</p>
            <h2 id="faq-title">A few details.</h2>
          </div>
          <div className="faq-list">
            {QUESTIONS.map((item) => (
              <details className="faq" key={item.question}>
                <summary>
                  {item.question}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing Full-Bleed Atmospheric River Section: "Faster inference. Better economics." */}
        <section
          className="economics-banner"
          id="contact"
          aria-labelledby="economics-banner-title"
          data-testid="economics-banner"
        >
          <div className="economics-banner__media" aria-hidden="true">
            <img
              src="./brand/economics-river-bg.png"
              alt=""
              className="economics-banner__img"
            />
            <div className="economics-banner__rain" />
            <div className="economics-banner__water-shimmer" />
            <div className="economics-banner__vignette" />
          </div>

          <div className="shell economics-banner__content" id="faster-inference">
            <p className="eyebrow mono economics-banner__eyebrow">
              06 / PRODUCTION DEPLOYMENT
            </p>
            <h2 id="economics-banner-title">
              Faster inference. Better economics.
            </h2>
            <p className="economics-banner__desc">
              Run open and custom models at the lowest latency and unit cost.
              Deploy with drop-in APIs, dedicated GPU capacity, and kernel-level
              optimizations engineered for your exact production traffic.
            </p>
            <div className="economics-banner__actions">
              <button
                type="button"
                className="button button--primary button--ripple-glow mono"
                onClick={() => openContact("API key & deployment access")}
                data-testid="economics-cta-btn"
              >
                GET API KEY <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="button button--secondary button--ripple-glow mono"
                onClick={() => openContact("Production workload review")}
              >
                TALK TO US
              </button>
            </div>

            <div className="economics-banner__specs">
              <div className="economics-spec">
                <span className="economics-spec__code mono">01 / DROP-IN API</span>
                <strong>Zero-rewrite integration</strong>
                <p>
                  OpenAI-compatible REST &amp; streaming endpoints that plug
                  directly into your existing serving stack.
                </p>
              </div>
              <div className="economics-spec">
                <span className="economics-spec__code mono">02 / INFRASTRUCTURE</span>
                <strong>Dedicated or VPC deployment</strong>
                <p>
                  Run on your own H100/B200 clusters, private cloud, or our
                  low-latency managed endpoints.
                </p>
              </div>
              <div className="economics-spec">
                <span className="economics-spec__code mono">03 / VERIFIED GAINS</span>
                <strong>Matched benchmark guarantees</strong>
                <p>
                  Measured TTFT, inter-token latency, and output quality
                  verified on your workload before cutover.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer shell">
        <div className="footer__main">
          <div className="footer__identity">
            <a href="#top" aria-label="DeepInference home">
              <Brand />
            </a>
            <p className="footer__tagline">Inference optimization for AI teams.</p>
            <div className="status-badge" aria-label="System status">
              <span className="status-badge__dot" aria-hidden="true" />
              <span>All systems operational</span>
            </div>
          </div>
          <nav aria-label="Footer navigation">
            <div className="footer__col">
              <span className="footer__col-label mono">EXPLORE</span>
              <a href="#benchmarks">Performance</a>
              <a href="#isoquant-engineering">Engineering</a>
              <a href="#self-optimizing">Self-optimizing</a>
              <a href="#solutions">Our focus</a>
            </div>
            <div className="footer__col">
              <span className="footer__col-label mono">WORK WITH US</span>
              <a href="#approach">How we work</a>
              <a href="#company">Company</a>
              <a href="#platform">KV cache calculator</a>
            </div>
            <div className="footer__col">
              <span className="footer__col-label mono">CONNECT</span>
              <a
                href="https://github.com/bruce12-glitch/DeepInference"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href="mailto:iambruce0012@gmail.com">
                Email us <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </nav>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} DeepInference · Built for production inference.</span>
          <a href="#top" className="mono">
            BACK TO TOP <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
        <div className="footer__wordmark" aria-label="DeepInference dot-matrix wordmark">
          <ThreeDotMatrixWordmark />
        </div>
      </footer>
      <ContactDialog dialogRef={dialogRef} topic={contactTopic} />
    </div>
  );
}
