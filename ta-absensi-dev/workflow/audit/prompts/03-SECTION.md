# STEP 3: SECTION AUDIT + FIX (run once per section, new session each time)

Input: `SECTION` = 01 to 14. Optional `MODE` = `audit` (Phase A only), `fix` (Phase B only), or `full` (default).

Read `audit/prompts/00-RULES.md`, only this section's rows in `audit/00-map.md`, and part B of `audit/01-foundation.md`. If either audit file is missing, stop and say so.

Report file: `audit/sections/section-<SECTION>.md` (Indonesian).

## Phase A: Audit (no source code edits)
Work through the subsections one at a time:
1. Read the Figma node: design context and screenshot.
2. Open the route at the matching viewport and state. Take one screenshot and run one measuring script.
3. Check:
   - Completeness: every element, text, icon, image, order, and state in the Figma node.
   - Visual: layout, size, spacing, type, color, border, radius, shadow, alignment.
   - Components: local JSX that duplicates an item in `src/components/` is a finding (Medium).
   - Function: click or type into each interactive element. Do not trigger destructive or real submit actions; mark them `Not verified`.
4. Write the findings to the report, then go to the next subsection.

One root cause = one finding. If ten cards share a wrong padding, write one row.

Report tables:
- **A. Status**: `| Subsection | Completeness | Visual | Function | Open findings |`
  - Completeness: Complete / Incomplete / Not implemented / Not verified
  - Visual: Match / Minor / Major / Not verified
  - Function: Working / Broken / Not implemented / Not verified / N/A
- **B. Temuan**: `| ID | Element + node ID | Property | Figma | FE before | Severity | File:line | Status | FE after |`

**Gate:** start Phase B only when every subsection has a row in table A. Phase B may update only Status and FE after in table B, may add new rows, and must not delete or soften a finding.

## Phase B: Fix
1. Load the skills. Group findings by file.
2. Fix Critical → High → Medium → Low, one file at a time, with small targeted diffs. No refactoring outside the findings.
3. Keep props, handlers, API calls, data fetching, and state logic as they are.
4. If the cause is in a shared component, follow the component rules and list the usages you checked.

## Phase C: Verify
1. Re-run the measuring script for every fixed element and write the real value in FE after.
2. Take one new screenshot per changed subsection and compare it with the Figma screenshot. Look for problems that are not on the list, not only for the ones you fixed.
3. Fix what still differs, then verify again. Maximum 2 rounds. After that, set the status to `Open` with the reason.
4. Re-test the interactions of changed subsections. Run the check commands. Check the console.
5. Review the diff of this session against `sop-react` and the component rules. Fix violations in the changed code; list older violations outside the findings without fixing them.
6. Set each finding to `Fixed` (measured), `Partial`, `Open`, or `Not verified`, and update table A.

Add to the report:
- **C. Perubahan kode**: `| File | Change | Reason |`, plus new or changed shared components and the usages checked.
- **D. Kepatuhan**: `| Rule (sop-react / reusable component) | File | Pass / Fail | Note |`, only rules relevant to the diff.
- **E. Regresi**: build, type-check, lint, console; old and new errors separated.
