import { useRef, useState } from "react";
import {
  ArrowDown,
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

const ENGAGEMENT = [
  {
    title: "Establish the baseline",
    description:
      "Start with your models, hardware, request mix, and latency targets. Agree on the workload and the result that would make a change worthwhile.",
    output: "Workload profile and success criteria",
  },
  {
    title: "Evaluate the changes",
    description:
      "Compare targeted optimizations against the baseline. Keep model quality, memory use, and performance under load in the same conversation.",
    output: "Matched evaluation and tradeoffs",
  },
  {
    title: "Choose what to deploy",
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
  const [contactTopic, setContactTopic] = useState("Inference optimization");
  function openContact(topic = "Inference optimization") {
    setContactTopic(topic);
    dialogRef.current?.showModal();
  }

  return (
    <div className="site" id="top">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <SiteHeader onContact={() => openContact()} />
      <main id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="brand-dot" aria-hidden="true" /> Inference
              optimization
            </p>
            <h1 id="hero-title">
              More from
              <br />
              every GPU.
            </h1>
            <p className="hero__description">
              DeepInference helps AI companies improve latency, memory use, and
              serving capacity. Built around your models, your workload, and the
              infrastructure you already run.
            </p>
            <div className="hero__actions">
              <button
                className="button button--primary"
                onClick={() => openContact()}
              >
                Talk to the team <ArrowUpRight size={16} aria-hidden="true" />
              </button>
              <a className="text-link" href="#solutions">
                Explore our work <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
            <p className="hero__footnote mono">
              LLM serving · GPU memory · Performance engineering
            </p>
          </div>
          <figure className="hero__landscape">
            <img
              src="./brand/mountain-valley.webp"
              alt="Clouds settling between layers of forested mountain ridges"
              width="1600"
              height="1067"
              fetchPriority="high"
            />
            <div className="landscape__frame" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <figcaption>
              <span className="mono">DEEPINFERENCE</span>
              <a
                href="https://unsplash.com/photos/oYEGPZebzGw"
                target="_blank"
                rel="noopener noreferrer"
              >
                Photography by Roberto Shumski{" "}
                <ArrowUpRight size={11} aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        </section>

        <div className="audience-strip shell">
          <span className="eyebrow">For teams building with AI</span>
          <span>Model builders</span>
          <span>AI platforms</span>
          <span>Enterprise AI</span>
        </div>

        <section
          className="section shell expertise"
          id="solutions"
          aria-labelledby="solutions-title"
        >
          <div className="section-heading">
            <p className="eyebrow">Our focus</p>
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
          className="engagement-section"
          id="approach"
          aria-labelledby="approach-title"
        >
          <div className="shell section">
            <div className="section-heading">
              <p className="eyebrow">Working together</p>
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
                <article className="engagement-step" key={step.title}>
                  <div className="engagement-step__index mono">
                    <span>0{index + 1}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <div className="engagement-step__output">
                    <span className="eyebrow">What you get</span>
                    <span>{step.output}</span>
                  </div>
                </article>
              ))}
            </div>
            <button
              className="text-link engagement-link"
              onClick={() => openContact("A workload assessment")}
            >
              Discuss your deployment{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>

        <section
          className="section shell company-section"
          id="company"
          aria-labelledby="company-title"
        >
          <div className="company-heading">
            <p className="eyebrow">The company</p>
            <Brand compact />
          </div>
          <div className="company-copy">
            <h2 id="company-title">
              We’re building DeepInference
              <br />
              for the teams running AI.
            </h2>
            <p>
              As models become more capable, the systems serving them have more
              work to do. Long context consumes memory. Concurrent traffic puts
              pressure on scheduling. Every deployment has its own tradeoffs.
            </p>
            <p>
              DeepInference is building inference optimization for AI companies,
              model builders, and infrastructure teams. Our focus is practical
              performance engineering, starting with the stack you already have.
            </p>
            <button
              className="text-link"
              onClick={() => openContact("Working together")}
            >
              Meet the team <ArrowUpRight size={16} aria-hidden="true" />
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
              <p className="eyebrow">Resources</p>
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
                  <span className="eyebrow">Interactive tool</span>
                  <span className="resource-title">
                    KV cache memory calculator
                  </span>
                  <span className="resource-description">
                    Estimate memory from model geometry, context, and
                    concurrency.
                  </span>
                </span>
                <Plus size={22} aria-hidden="true" />
              </summary>
              <div className="resource-disclosure__body">
                <CacheLab />
              </div>
            </details>
            <details className="resource-disclosure benchmark-reference">
              <summary>
                <span>
                  <span className="eyebrow">External benchmark · Isoquant</span>
                  <span className="resource-title">
                    GLM-5.3-Flash public API performance
                  </span>
                  <span className="resource-description">
                    Published provider figures, viewed 9 November 2026.
                  </span>
                </span>
                <Plus size={22} aria-hidden="true" />
              </summary>
              <div className="benchmark-reference__body">
                <p className="reference-source">
                  Isoquant reports the following p50 results for its
                  GLM-5.3-Flash API.
                </p>
                <dl className="reference-metrics">
                  <div>
                    <dt>Time to first token</dt>
                    <dd>
                      452 <span>ms</span>
                    </dd>
                  </div>
                  <div>
                    <dt>End-to-end latency</dt>
                    <dd>
                      2.3 <span>sec</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Output throughput</dt>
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
                <span className="eyebrow">vLLM documentation</span>
                <span>
                  Optimization and tuning{" "}
                  <ArrowUpRight size={17} aria-hidden="true" />
                </span>
              </a>
              <a
                href="https://vllm-project.github.io/2025/09/05/anatomy-of-vllm.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="eyebrow">vLLM engineering</span>
                <span>
                  Inside an inference serving system{" "}
                  <ArrowUpRight size={17} aria-hidden="true" />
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
            <p className="eyebrow">Before we begin</p>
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

        <section
          className="contact-section"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="shell contact-layout">
            <div>
              <p className="eyebrow">Talk to DeepInference</p>
              <h2 id="contact-title">
                What are you
                <br />
                running into?
              </h2>
              <p>
                Bring your model, your workload, and the constraint you want to
                change.
              </p>
            </div>
            <button
              className="button button--primary"
              onClick={() => openContact()}
            >
              Start a conversation <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>
      <footer className="site-footer shell">
        <div className="footer__main">
          <div>
            <a href="#top" aria-label="DeepInference home">
              <Brand />
            </a>
            <p>Inference optimization for AI teams.</p>
          </div>
          <nav aria-label="Footer navigation">
            <a href="#solutions">Our focus</a>
            <a href="#approach">How we work</a>
            <a href="#company">Company</a>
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
          </nav>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} DeepInference</span>
          <a href="#top">
            Back to top <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </footer>
      <ContactDialog dialogRef={dialogRef} topic={contactTopic} />
    </div>
  );
}
