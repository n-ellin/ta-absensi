# STEP 4: FINAL CHECK (run once, new session)

Read `audit/prompts/00-RULES.md` first. Do not edit source code and do not re-read Figma design context.

## Do
1. Check that all section reports exist and every ID in `audit/00-map.md` has a status. List what is missing.
2. From each section report, extract with search: table A and the rows in table B that are not `Fixed`. Do not read full reports.
3. Run the check commands once on the final code.
4. Later sections may have broken earlier ones. Open each section's main route once. Look for layout breaks and console errors.
5. Spot-check 1 subsection in each of 5 sections: pick those with the most Critical/High findings marked `Fixed`. Compare a fresh FE screenshot with a fresh Figma screenshot and re-measure 3 fixed values. If one fails, mark it `Reopened` and check the rest of that section's Critical/High fixes.
6. Search for duplicates of `src/components/` items introduced during the work (use the "Perubahan kode" tables and `git diff --stat`).

## Write `audit/FINAL-AUDIT.md` (Indonesian)
- **A. Kesimpulan**: at most 6 lines.
- **B. Matriks**: `| Section | Completeness | Visual | Function | Fixed | Open | Not verified |`
- **C. Sisa pekerjaan**: `| Finding ID | Section | Component | Problem | Severity | Suggested fix |`, sorted by severity.
- **D. Hasil spot-check dan regresi**: what was checked, what passed, what was reopened.
- **E. Komponen**: duplicates, unjustified new components, inconsistent variants.
- **F. Belum terverifikasi**: item and reason.

Percentages only from counted rows, with the formula shown. Never present completed subsections as pixel similarity.
