# STEP 2: FOUNDATION (run once, before any section)

Read `audit/prompts/00-RULES.md` and `audit/00-map.md` first. Then load the skills named in the rules.

Goal: fix tokens and shared components once, so the same mismatch is not found and patched again in 14 sections.

## Do
1. Compare map tables C and D with the code: theme/token file, global styles, fonts, and the listed files in `src/components/`.
2. For each shared component, read its Figma node once: variants, sizes, and states.
3. Write the mismatches to the report before editing anything.
4. Fix in this order: fonts and tokens → shared component defaults → missing variants. Change a default only when Figma uses that look consistently; otherwise add a variant.
5. For every changed component, list its usages and open 2 or 3 pages that use it differently. Check for layout breaks and new console errors.
6. Run the check commands. Separate old errors from new ones.

Do not touch page-level layout in this step.

## Write `audit/01-foundation.md` (Indonesian)
- **A. Perubahan**: `| Token/component | Figma | Before | After | File | Pages checked |`
- **B. Aturan pakai**: which variant or prop to use for which Figma look. Later sessions rely on this, so keep it exact and short.
- **C. Belum selesai**: item and reason.
- **D. Cek**: build, type-check, lint, console.
