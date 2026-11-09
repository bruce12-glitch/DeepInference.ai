# DeepInference

Inference optimization for AI companies, model builders, and infrastructure teams.

<<<<<<< backup/redesign-before-granular-2026-11-09-f26416e
=======
Inference optimization for AI companies, model builders, and infrastructure teams.

>>>>>>> main
[Open the DeepInference website](https://deepinference-inference.coolgoose68.chatgpt.site) — private preview, ChatGPT sign-in required.

## Run locally

```bash
npm ci
npm run dev
```

The Express/Vite development server uses port 3000 by default. Use `npm run dev -- --port 4173` to select another port.

```bash
npx tsc --noEmit
npm run build
npm run preview
```

The static website builds to `dist/` and supports root or project-subpath hosting through Vite's relative asset base. `.openai/hosting.json` identifies its existing Sites preview.
<<<<<<< backup/redesign-before-granular-2026-11-09-f26416e

## Frontend

- `src/App.tsx` contains the customer journey, company information, sourced resources, and contact entry points.
- `src/components/OptimizationFocus.tsx` connects optimization areas with an illustrative serving path and a relevant inquiry topic.
- `src/components/SiteHeader.tsx` provides responsive navigation with keyboard and outside-click dismissal.
- `src/components/ContactDialog.tsx` validates an introduction and prepares an editable email draft with a clipboard fallback.
- `src/components/CacheLab.tsx` estimates KV cache memory from explicit model and workload inputs.
- `src/index.css` defines the responsive design, typography, states, and reduced-motion behavior.
- `public/brand/` contains the original identity assets, social images, and credited landscape photograph.

## Sources and contact

The external benchmark resource credits Isoquant's published API figures and records the date viewed. Technical resource links point to vLLM's primary documentation. The landscape photograph is by Roberto Shumski under the Unsplash License, with a visible credit in the hero. Read [the design review](docs/design-review.md) for measurements, provenance, content scope, and browser coverage.

The contact flow prepares an email to the existing project address, `iambruce0012@gmail.com`. The visitor reviews the draft and sends it in their own email app. Form details remain in browser memory until the visitor chooses to copy them or open the draft.

=======

## Frontend

- `src/App.tsx` contains the customer journey, company information, sourced resources, and contact entry points.
- `src/components/OptimizationFocus.tsx` connects optimization areas with an illustrative serving path and a relevant inquiry topic.
- `src/components/SiteHeader.tsx` provides responsive navigation with keyboard and outside-click dismissal.
- `src/components/ContactDialog.tsx` validates an introduction and prepares an editable email draft with a clipboard fallback.
- `src/components/CacheLab.tsx` estimates KV cache memory from explicit model and workload inputs.
- `src/index.css` defines the responsive design, typography, states, and reduced-motion behavior.
- `public/brand/` contains the original identity assets, social images, and credited landscape photograph.

## Sources and contact

The external benchmark resource credits Isoquant's published API figures and records the date viewed. Technical resource links point to vLLM's primary documentation. The landscape photograph is by Roberto Shumski under the Unsplash License, with a visible credit in the hero. Read [the design review](docs/design-review.md) for measurements, provenance, content scope, and browser coverage.

The contact flow prepares an email to the existing project address, `iambruce0012@gmail.com`. The visitor reviews the draft and sends it in their own email app. Form details remain in browser memory until the visitor chooses to copy them or open the draft.

>>>>>>> main
Earlier simulation components and optional Gemini server routes remain available as legacy source. The company landing page renders independently of those routes.
