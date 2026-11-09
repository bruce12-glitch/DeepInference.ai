# DeepInference company website

Updated on 9 November 2026.

## Reference observations

The public Isoquant homepage was read and inspected in the browser at a 1363 px viewport. Its header and product sections use compact mono navigation, square actions, wide content divisions, a photographic hero, and restrained rules. Measured body colors were `#101211` and `#e7ece8`. The hero declared Arial at 57.246 px with a 1.08 line height. Navigation declared an SFMono/Consolas stack at 11 px. These are measurements of the inspected viewport. [Isoquant](https://isoquant.ai/)

Anthropic's homepage was inspected in the browser. The computed canvas was `#faf9f5`, primary text `#141413`, and secondary text `#5e5d59`. The page declared its custom anthropicSans font. DeepInference uses available open fonts and an original mark. [Anthropic](https://www.anthropic.com/)

## Implemented direction

A cream canvas and light company header frame an original, split composition with real landscape photography. The page uses DM Sans for the interface, Newsreader for section headings, and IBM Plex Mono for supplementary labels. Open sections, fine rules, and compact rectangular actions carry the visual hierarchy.

The customer journey presents the company offer, three optimization areas, the proposed engagement process, company information, optional engineering resources, FAQs, and contact. The interactive service selector connects each optimization area with its relevant request stage and evaluation scope. Its diagram illustrates a serving path.

| Token        | Value     | Role                      |
| ------------ | --------- | ------------------------- |
| Paper        | `#faf9f5` | Main canvas               |
| Ink          | `#24251f` | Primary text and actions  |
| Muted        | `#65665b` | Secondary text            |
| Accent       | `#934b33` | Links and active controls |
| Sage         | `#e9eddf` | Serving detail panel      |
| Clay surface | `#e7c9b4` | Contact section           |

## Content and asset provenance

DeepInference's company description comes from the repository's stated focus on inference optimization for AI companies, model builders, and infrastructure teams. Workload assessment, evaluation, and integration planning express the proposed engagement process already present in the site. Commercial scope should be agreed with the team. [Repository](https://github.com/bruce12-glitch/DeepInference)

The optional external benchmark disclosure reproduces three numerical provider claims from Isoquant's public homepage as viewed on 9 November 2026. The visible attribution identifies Isoquant and its GLM-5.3-Flash API. The values are 452 ms p50 time to first token, 2.3 sec p50 end-to-end latency, and 158.9 tok/s p50 output throughput. [Published source](https://isoquant.ai/#public-api-performance)

The descriptions of prefill, cache pressure, batching, and scheduling are grounded in primary engineering documentation. The website describes areas for evaluation with DeepInference. [vLLM optimization documentation](https://docs.vllm.ai/en/latest/configuration/optimization/) [vLLM serving architecture](https://vllm-project.github.io/2025/09/05/anatomy-of-vllm.html)

`public/brand/mountain-valley.webp` is a locally served, optimized photograph by Roberto Shumski, offered under the Unsplash License. The hero includes a visible photographer credit. The SVG mark, wordmark, and social layout were authored for DeepInference. [Photograph and license](https://unsplash.com/photos/misty-forest-valley-with-mountains-in-background-oYEGPZebzGw)

## Coverage and behavior

| Surface                 | Coverage                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| Isoquant homepage       | Desktop header, hero, page structure, content, computed style samples                       |
| Isoquant companies page | Public text and structure                                                                   |
| Anthropic homepage      | Desktop text and computed style samples                                                     |
| DeepInference           | 320, 390, 768, and 1440 px frames with resources open and closed                            |
| Service selector        | Keyboard activation, selected panel, contextual contact topic                               |
| Mobile navigation       | Open, section navigation, and menu dismissal                                                |
| Contact                 | Required-field validation, editable email draft, Escape, focus restoration                  |
| Calculator              | Precision change from 16-bit to 8-bit, 16 GiB to 8 GiB with other default inputs held fixed |

The reference sites' account flows and private services were outside the inspection scope. Public source claims remain attributed to their publisher. The contact form prepares an email draft addressed to the existing project contact. Sending remains a visitor action. The calculator uses the full-sequence analytical memory formula shown in its disclosure.

## Contrast

Computed text contrast on the implemented solid backgrounds follows below. The photograph caption has an opaque-to-transparent dark backing. These samples cover the listed pairs.

| Pair           | Foreground | Background | Ratio |
| -------------- | ---------- | ---------- | ----- |
| Primary text   | `#24251f`  | `#faf9f5`  | 14.66 |
| Secondary text | `#65665b`  | `#faf9f5`  | 5.53  |
| Accent links   | `#934b33`  | `#faf9f5`  | 6.05  |
| Contact body   | `#6b4e3b`  | `#e7c9b4`  | 4.83  |
| Serving detail | `#59654b`  | `#e9eddf`  | 5.21  |
