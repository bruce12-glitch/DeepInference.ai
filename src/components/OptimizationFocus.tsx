import { useState } from "react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";

const AREAS = [
  {
    name: "Response latency",
    description:
      "Find the wait between a request arriving and the answer beginning. Review prompt processing and scheduling against your response-time target.",
    techniques: [
      "Prefill and prompt processing",
      "Request scheduling",
      "Time to first token and inter-token latency",
    ],
    stage: "Prefill",
    topic: "Latency optimization",
  },
  {
    name: "GPU memory",
    description:
      "Understand how context length and concurrent requests use GPU memory. Evaluate cache management with retrieval quality and available capacity in view.",
    techniques: [
      "KV cache allocation",
      "Context length and concurrency",
      "Peak memory and output quality",
    ],
    stage: "KV cache",
    topic: "GPU memory optimization",
  },
  {
    name: "Serving throughput",
    description:
      "Look at how requests share compute. Evaluate batching and execution settings at the load your application needs to handle.",
    techniques: [
      "Batching and execution",
      "Traffic and queueing behavior",
      "Tokens per second at a latency target",
    ],
    stage: "Decode",
    topic: "Throughput optimization",
  },
];

export function OptimizationFocus({
  onContact,
}: {
  onContact: (topic: string) => void;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="optimization-focus">
      <div className="focus-list">
        {AREAS.map((area, index) => (
          <article
            className={`focus-item${active === index ? " is-active" : ""}`}
            key={area.name}
          >
            <h3>
              <button
                id={`focus-control-${index}`}
                type="button"
                aria-expanded={active === index}
                aria-disabled={active === index}
                aria-controls={`focus-panel-${index}`}
                onClick={() => setActive(index)}
              >
                <span className="mono">0{index + 1}</span>
                {area.name}
                {active === index ? (
                  <Minus size={18} aria-hidden="true" />
                ) : (
                  <Plus size={18} aria-hidden="true" />
                )}
              </button>
            </h3>
            <div
              id={`focus-panel-${index}`}
              role="region"
              aria-labelledby={`focus-control-${index}`}
              hidden={active !== index}
            >
              <p>{area.description}</p>
              <button
                className="text-link"
                onClick={() => onContact(area.topic)}
              >
                Discuss this with us{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="focus-detail" aria-live="polite" data-testid="serving-stack-diagram">
        <div className="focus-detail__heading">
          <span className="eyebrow">Inside the serving stack</span>
          <span className="mono focus-detail__stage-tag">{AREAS[active].stage}</span>
        </div>

        <div
          className={`serving-path serving-path--${active}`}
          role="group"
          aria-label="Animated LLM serving request path"
        >
          {/* Animated incoming prompt request lines */}
          <div className="request-lines" aria-hidden="true">
            <i style={{ ["--line-idx" as string]: 0 }} />
            <i style={{ ["--line-idx" as string]: 1 }} />
            <i style={{ ["--line-idx" as string]: 2 }} />
            <i style={{ ["--line-idx" as string]: 3 }} />
          </div>

          {/* 01 Prefill Node */}
          <div
            className={`serving-node ${active === 0 ? "is-selected" : ""}`}
            onClick={() => setActive(0)}
            role="button"
            tabIndex={0}
            aria-label="01 Prefill stage"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(0);
              }
            }}
          >
            <span className="serving-node__scan" aria-hidden="true" />
            <span>01</span>
            <strong>Prefill</strong>
            <div className="node-bars" aria-hidden="true">
              <i style={{ ["--bar-idx" as string]: 0 }} />
              <i style={{ ["--bar-idx" as string]: 1 }} />
              <i style={{ ["--bar-idx" as string]: 2 }} />
              <i style={{ ["--bar-idx" as string]: 3 }} />
              <i style={{ ["--bar-idx" as string]: 4 }} />
            </div>
            <span className="serving-node__connector" aria-hidden="true">
              <b className="serving-node__packet" />
            </span>
          </div>

          {/* 02 KV Cache Node */}
          <div
            className={`serving-node ${active === 1 ? "is-selected" : ""}`}
            onClick={() => setActive(1)}
            role="button"
            tabIndex={0}
            aria-label="02 KV cache stage"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(1);
              }
            }}
          >
            <span className="serving-node__scan" aria-hidden="true" />
            <span>02</span>
            <strong>KV cache</strong>
            <div className="node-grid" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <i
                  key={i}
                  style={{ ["--cell-idx" as string]: i }}
                  className={
                    i === 2 || i === 5 || i === 8 || i === 11
                      ? "is-paged-dim"
                      : i === 1 || i === 6 || i === 9
                        ? "is-paged-peak"
                        : ""
                  }
                />
              ))}
            </div>
            <span className="serving-node__connector" aria-hidden="true">
              <b
                className="serving-node__packet"
                style={{ animationDelay: "0.45s" }}
              />
            </span>
          </div>

          {/* 03 Decode Node */}
          <div
            className={`serving-node ${active === 2 ? "is-selected" : ""}`}
            onClick={() => setActive(2)}
            role="button"
            tabIndex={0}
            aria-label="03 Decode stage"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(2);
              }
            }}
          >
            <span className="serving-node__scan" aria-hidden="true" />
            <span>03</span>
            <strong>Decode</strong>
            <div className="node-tokens" aria-hidden="true">
              <i style={{ ["--tok-idx" as string]: 0 }} />
              <i style={{ ["--tok-idx" as string]: 1 }} />
              <i style={{ ["--tok-idx" as string]: 2 }} />
            </div>
          </div>

          {/* Animated output stream rail */}
          <div className="output-line" aria-hidden="true">
            <b className="output-line__packet" />
          </div>
        </div>

        <p className="focus-detail__caption">
          {AREAS[active].stage} in the inference request path
        </p>

        <div className="focus-checks">
          <span className="eyebrow">In scope for evaluation</span>
          <ul>
            {AREAS[active].techniques.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <a
          className="focus-source"
          href="https://docs.vllm.ai/en/latest/configuration/optimization/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Engineering reference · vLLM{" "}
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
