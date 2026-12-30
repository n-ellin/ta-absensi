# STEP 1: FIGMA MAP (run once)

Read `audit/prompts/00-RULES.md` first. Do not edit source code.

Goal: a small index that lets later sessions jump straight to the right node and file. This is not a spec document.

## Do
1. Use `figma_metadata` (localfig) to list pages, main sections, and subsections. Go only as deep as the subsection level. Expected: 14 sections × 7 subsections. Record the real count; if it differs, report it and do not invent or merge entries.
2. Use `figma_tokens` (localfig) on one representative frame for tokens.
3. Match each section to its FE route and entry file by searching the router and page folders. Do not read component bodies.
4. List components that appear in 3 or more sections with one node ID each.
5. Do not read detailed node properties in this step.

## Write `audit/00-map.md` (Indonesian)
- **A. Ringkasan**: sections, subsections, pages, and anything different from 14 × 7.
- **B. Peta**: `| ID | Section | Subsection | Node ID | Frame size | Route | Entry file |` with IDs `01.1` to `14.7`. Use `Belum ada` when no FE page exists.
- **C. Token**: `| Token/style | Figma value | Token in code |`
- **D. Shared components**: `| Figma component | Node ID | src/components match | Sections |`
- **E. Unknown**: inaccessible or ambiguous items.

## Done when
Every subsection has a node ID or is listed in E, and the row count in B equals the count in A.
