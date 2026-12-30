# RULES (shared by every prompt)

## Project config (fill in once)
- Figma file URL: https://www.figma.com/design/Dtsme9pWoRtB9xDD2HPEUA/TA-XII?node-id=0-1
- Dev command / URL: `npm run dev` / http://localhost:5173 (usually already running; reuse it, never use another port because of CORS)
- Check commands: `npm run build` / `npm run lint` / type-check with TypeScript 5.9.3 (`tsc -p tsconfig.app.json --noEmit`; TypeScript is not installed in the project, so do not use `npx tsc`). Run them in parallel. Baseline: 75 lint warnings, 18 type errors; add none.
- Viewports: 1440 desktop first (priority), then 390 mobile when the subsection has a mobile frame. Mobile is the same website opened on a phone: one responsive page (same route and components), never a separate app or a duplicate page. Source of truth: Figma page `website`.
- Test login: accounts per role are listed under "Akun" in `dokumentasi-absensi/data-uji/PANDUAN-UJI-ENJELLINA.md` (password is there too). Test backend: http://localhost:8081/api/v1, login field is `identifier`. Never run `uji.ps1 -Reset` and never use the backend on 8080.

If a value above is still a `<placeholder>`, find it in the repo (e.g. `package.json`). If it is not there, ask once, then stop.

## Mandatory goals
1. The page layout and composition match Figma within the tolerance below. Shared components keep the look they have in code (see Truth).
2. All new or changed code follows the `sop-react` skill.
3. UI elements use the reusable components in `src/components/` whenever an equivalent exists.

If 1 and 3 conflict, 3 wins: use the shared component as it is in code.

## Truth
- User decision, overrides every prompt: shared components and tokens in `src/components/` and `src/styles/` are already corrected by the user. The code is their source of truth, not Figma. Do not edit those files, and do not override their look from feature CSS. A difference between such a component and Figma is not a finding.
- Exception 1 (user decision): the `danger` variant of `src/components/ui/Alert` follows the Figma style. Other Alert variants and all other components stay as they are in code.
- Exception 2 (user decision): the width of `src/components/ui/Modal` is restored to the sizes already written in `Modal.css` (sm 400, md 560, lg 720), which Bootstrap was overriding with 500. Nothing else in Modal changes.
- Exception 3 (user decision): new components for the floating note input and the mobile "Filter" button/sheet may live in `src/components/ui/`. Reuse them in later sections instead of building new ones.
- `/kelas` (user decision): Figma section 03 is the reference. In section 09, do not restyle `/kelas`; list differences as "ikut section 03", not as findings.
- Figma decides only the page: layout, order, spacing between elements, text, and missing or extra elements. Existing code decides behavior, data, and API contracts.
- Never edit Figma. `figma_eval` can write: use it only to read, and never call `figma_place_image`. Never replace real data with dummy data.
- Differences caused only by data (names, numbers, row count) are not findings.
- Write `Unknown` or `Not verified` when you cannot check something. Never invent a value, screenshot, or result.
- "Match" requires evidence from the rendered page, not from reading code.

## Evidence: measure first, look second
1. Numbers (size, spacing, font, color, radius, border, shadow): compare Figma values with `getComputedStyle` / `getBoundingClientRect` from the running page. Use one script that returns only the needed properties for all elements of a subsection.
2. Composition, icons, images, missing elements: compare one Figma screenshot with one FE screenshot at the same viewport and UI state.
3. Tolerance: size and position ±1px; color, font size, weight, line-height, and radius must be exact. Text width may differ by font rendering.

## Token budget
- Figma source: use only the `localfig` MCP (`figma_status`, `figma_metadata`, `figma_eval`, `figma_tokens`, `figma_export`). Never call the official Figma MCP. Where a prompt says "design context", read node properties with `figma_eval`; where it says "screenshot", use `figma_export`. Work on the subsection node, never on a whole page or section, once per subsection.
- Do not fetch the same node twice. Values already written in `audit/` are the cache.
- If localfig is not connected or times out: save progress, report where you stopped, and end. Do not retry in a loop and do not fall back to the official Figma MCP.
- Code: search first, then read only the matching files or line ranges. Do not scan the whole repo.
- Browser: no full DOM or accessibility dumps when a targeted script answers the question. Crop screenshots to the subsection.
- Pipe build/lint/test output through a filter; show errors only.
- Do not read other sections' reports.
- No narration between steps. Save tokens on prose, never on checking.

## Components
- Before writing any UI element, check `src/components/` and its barrel exports. Existing: Button, Input, Toast/useToast/Toaster, Dropdown, Pagination, Alert, Table, DatePicker, Modal, StateBox, Select, PageLoader, Checkbox, TextareaField, PasswordInput, SearchField, Stepper, OtpInput, Divider, ErrorText, ActionButtons, Spinner.
- Order of choice: reuse as is → existing variant/prop. If neither fits, do not change the shared component and do not create a new one: record it in the report as a question for the user.
- Never duplicate an existing component or add a second styling system.
- Use existing design tokens. Do not hardcode a value that has a token.
- Shared components are read-only in this workflow.

## Skills (code-editing prompts only)
- `sop-react`: mandatory for all new or changed code. No skill file exists; the user approved the "React Coding SOP" section in `~/.claude/CLAUDE.md` as its replacement. If it conflicts with `ponytail`, `sop-react` wins.
- `ponytail`: smallest correct diff, no over-engineering. It never justifies skipping a finding or a check.
- `frontend-design`: mandatory for styling work: spacing, margin, padding, gap, alignment, typography, hierarchy, responsive behavior, hover/focus states, and animation. Values defined in Figma are used exactly; the skill decides only what Figma does not define. Animation: follow the Figma prototype; if there is none, use only subtle transitions (150-250ms) on interactive elements and respect `prefers-reduced-motion`. No creative redesign.
- If another skill is unavailable, say so in the report and continue.

## Severity
- Critical: missing or broken feature/subsection.
- High: wrong structure, layout, or component.
- Medium: clearly visible style difference.
- Low: small style difference.

## Output
- Reports in Indonesian: tables and short phrases, no repeated Figma specs for things that already match.
- Save after each subsection so another session can resume. If the report already exists, continue from the first unfinished row.
- Do not commit. End with at most 8 lines: result, what is left, report path, and a suggested commit message if code changed.
