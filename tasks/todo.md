# Todo: Simple Calendar app (month view)

Stack: plain HTML, CSS, JavaScript. No build step, no libraries, no network.
Files: `index.html`, `styles.css`, `app.js`.
Rules: 4px grid, 48px buttons, WCAG AA (see `.claude/claude.md`).
Storage: localStorage key `calendar.events.v1`, JSON array of `{ id, title, date, start, end, notes }`.

## Tasks

- [x] 1. **Scaffold.** Create `index.html`, `styles.css`, `app.js`.
  - AC: opening the page through a local server shows a header and no console errors.
- [x] 2. **Month grid.** Weekday headings, leading and trailing days, today highlighted, Prev / Next / Today buttons.
  - AC: any month has the right days on the right weekdays (check Feb 2028, a leap year). Today has a non-color cue. Buttons are 48px. Month and year are announced to screen readers.
- [x] 3. **Storage.** `loadEvents()` and `saveEvents()` with JSON in localStorage.
  - AC: events survive a reload. Corrupt JSON does not break the page and shows a notice. If storage is unavailable, the app still works for the session.
- [x] 4. **Events in the grid.** Each day lists its events (time and title), sorted by time, "+N more" after 2.
  - AC: an event shows only on its date. Long titles truncate with an ellipsis and the full title stays available to assistive tech.
- [x] 5. **Add-event modal.** Native `<dialog>` with title, date, start, end, notes.
  - AC: opens with the clicked date filled in, focus goes to the title field, Escape and Cancel close it, focus returns to the trigger, Tab stays inside, every field has a label, controls are 48px.
- [x] 6. **Validation.** Title 1 to 80 characters after trimming. Date required and valid. End after start. Notes up to 500 characters.
  - AC: errors show inline, linked with `aria-describedby`; the first error gets focus; nothing is saved until all fields pass.
- [x] 7. **Edit and delete.** Click an event to open the modal prefilled with Save and Delete. Delete asks for confirmation.
  - AC: edits change the stored event, not a copy. Delete removes it from the grid and storage only after confirmation. Cancel changes nothing.
- [x] 8. **Responsive layout.** At 860px and narrower, cells shrink and events show as a count; tapping a day opens its events.
  - AC: at 390px no horizontal scroll, grid readable, touch targets 48px or more.
- [x] 9. **Accessibility and contrast pass.**
  - AC: every feature works by keyboard, focus ring is visible, text contrast is 4.5:1 or more (measured), `prefers-reduced-motion` respected.
- [x] 10. **Review.** Fill in the Review section below.
  - AC: lists files, test results, and anything not done.

Out of scope: recurring events, week/day views, drag and drop, accounts or sync, time zones, import/export.

## Review

**Files:** `index.html` (shell, grid table, `<dialog>` form, CSP meta), `styles.css` (4px-grid tokens, responsive), `app.js` (state, storage, render, validation, dialog). No libraries, no network.

**What it does**
- Month grid (always 6 rows), Prev / Next / Today, today marked with a filled circle and `aria-current="date"`.
- Click or press Enter on a day to open the modal. It shows that day's events as 48px buttons (tap one to edit it) above the form. "Add event" opens the same modal.
- Validation: title 1-80 characters, valid date, end after start (and a start if there's an end), notes up to 500. Errors show inline, linked with `aria-describedby`, and the first error gets focus. Nothing saves until all pass.
- Delete asks `confirm()` first. Events are stored as JSON in localStorage (`calendar.events.v1`); corrupt or unavailable storage shows a notice instead of breaking.

**Change from the plan:** each day is one button (preview text inside it is not clickable) instead of separate clickable event chips. This avoids nested buttons and keeps every target at 48px or more. Editing happens from the day list in the modal.

**Tested** (local server, Playwright, 1280px and 390px)
- Grid: Nov 2026 has 30 days and today marked; Feb 2028 has 29 days starting on Tuesday; 1 tab stop (roving), arrow keys move across month boundaries (Nov 30, down, right = Dec 8).
- Add, validation (empty title, end before start), save, reload (persists), edit (same id, count unchanged), delete (cancel keeps it, confirm removes it).
- 4 events on one day: shows 2, "+2 more", long title truncated with the full text in the cell's `aria-label`.
- Escape closes the modal without saving and returns focus to the cell. Corrupt JSON shows the notice and the app still works.
- 390px: no horizontal overflow, cells 52x56px, count badge instead of chips, all dialog controls 48px.
- Contrast (all pass AA 4.5:1): body 14.76, muted text 6.46, other-month days 6.02, weekday headers 6.02, white on accent 6.70, event chips 8.41, error red 6.57. Input border 3.66 (needs 3:1).
- 0 console errors.

**Bugs found and fixed while testing:** day numbers were vertically centered in empty cells (now top-aligned); the Delete button showed on the Add form because `.btn{display:inline-flex}` overrode `hidden` (fixed with `[hidden]{display:none!important}`).

**Not done / limits**
- Out of scope as planned: recurring events, week/day views, drag and drop, sync, time zones, import/export.
- Delete uses the browser's `confirm()`, which looks different per browser.
- Not tested in Safari or Firefox, or with a screen reader; the checks are DOM and keyboard based.
- Tab focus inside the dialog relies on the native `<dialog>` behavior; I did not test Tab wrapping by hand.
- No git repo in this folder yet. If you add one, add a `.gitignore` (`.env`, `.env.*`, `.claude/settings.local.json`, `.claude/logs/`) before the first commit.
- Both reference PDFs are on the Desktop; I used the numbers in `claude.md` (4px grid, 48px buttons) and did not re-read the books.

---

# Accessibility patches (from the a11y review)

- [x] 1. `role="grid"` on the table; Home/End (week start/end) and PageUp/PageDown (month) keys.
- [x] 2. Form error summary (`role="alert"`) listing every problem; hidden again when the form is reset.
- [x] 3. Notice is always rendered (empty = zero height) so a screen reader announces it when text is set.
- [x] 4. `forced-colors` rules: borders for today's number, chips, count badge and primary button.
- [x] 5. `aria-required="true"` on Title and Date.
- [x] 6. Picking an event from the day list moves focus to the dialog heading ("Edit event").
- [x] 7. Clicking the backdrop no longer closes the dialog (no accidental loss of typed input).

## Review
- Files changed: `index.html`, `styles.css`, `app.js`. No new files or libraries.
- Tested at 1280px: grid role present; from Nov 18, Home goes to Nov 15, End to Nov 21, PageDown to Dec 21; two errors show in one alert and focus goes to the first bad field; a valid save works; focus lands on the heading after choosing a listed event; a backdrop click leaves the dialog open; the corrupt-storage notice is visible with its text; delete still works; 0 console errors.
- Not tested: a real screen reader, and forced-colors mode (the CSS is in place but I did not render it).
- Left as is (low priority): `aria-live` on the month heading, fixed px font sizes, day-cell names that do not start with the visible number.

---

# Restyle with Tailwind CSS v4 (PLAN, awaiting your OK)

Source: current Tailwind docs fetched through Context7 (`/websites/tailwindcss`). Scope: **Calendar app only**; the MIORA page is left alone (stricter CSP, live page). Generated CSS is **committed**, so GitHub Pages and Netlify keep serving plain files with no build command.

## What the docs say (v4)
- Install: `npm install tailwindcss @tailwindcss/cli`. Build: `npx @tailwindcss/cli -i ./src/input.css -o ./styles.css`. The input file starts with `@import "tailwindcss";`.
- No `tailwind.config.js`. Design tokens live in CSS: `@theme { --color-ink: #1F2933; ... }` creates `bg-ink`, `text-ink`, etc.
- Class names are found automatically in HTML and JS files. Extra paths use `@source`.
- Variants we already rely on exist as prefixes: `focus-visible:`, `forced-colors:`, `motion-reduce:`, `aria-*:` (e.g. `aria-pressed:`), and `max-md:`.
- Default spacing step is 4px (`p-1` = 4px, `min-h-12` = 48px), which matches the 4px grid and 48px button rules.

## Constraints and risks
- The page's CSP is `style-src 'self'` with no inline styles. Output must be a same-origin file; the Play CDN script is not allowed. No CSP change is needed.
- Tailwind's reset ("preflight") changes default element styles (tables, dialog, buttons, headings), so the look must be re-checked after the conversion.
- Classes built in `app.js` (`el('button','bday')`) must appear as full strings so Tailwind can find them.
- Adding `package.json` means Netlify may run `npm install` on deploy. Harmless but slower; no build command is added.
- `node_modules/` stays out of git.

## Plan
- [x] 1. Add `package.json` (dev dependencies `tailwindcss`, `@tailwindcss/cli`; a `build` script) and add `node_modules/` to `.gitignore`.
  - AC: `npm run build` writes `styles.css` with no errors.
- [x] 2. Create `src/input.css`: `@import "tailwindcss";`, `@theme` tokens using the exact current hex values, and `@source` for `index.html` and `app.js`.
  - AC: token hex values match today's palette, so measured contrast is unchanged.
- [x] 3. Convert `index.html` markup from hand-written classes to utilities (header, table, dialog, form, buttons).
  - AC: layout matches the current one at 1280px and 390px; all buttons 48px; spacing on the 4px grid.
- [x] 4. Convert the class strings in `app.js` (day cells, event chips, count badge, day-list buttons) to utilities.
  - AC: grid, chips and "+N more" look and behave as now.
- [x] 5. Keep the accessibility behaviors as variants: `focus-visible:` ring, `forced-colors:` borders, `motion-reduce:`, `aria-*:` states, and the `[hidden]` fix.
  - AC: all focusable controls still show a ring; contrast still passes AA; reduced motion respected.
- [x] 6. Build, then remove the old hand-written rules so `styles.css` is only generated output.
  - AC: `styles.css` loads from the same origin; 0 console errors; CSP unchanged.
- [x] 7. Update README (how to rebuild CSS: `npm install`, `npm run build`) and mention Tailwind v4.
  - AC: a fresh clone can rebuild the CSS from the README steps.
- [ ] 8. Test at 1280px, 390px and 320px (screenshots before and after), run the `/a11y-check` prompt, run `/security-review`, then push only on your OK.
  - AC: no visual regressions; a11y findings no worse than today.
- [x] 9. Add a Review section here.

## Open question
- Answered: you approved `npm install` (local `node_modules/`, not committed).

## Progress (all local, NOT committed or pushed)
- Installed `tailwindcss` and `@tailwindcss/cli` 4.3.5 as dev dependencies. npm reported 0 vulnerabilities. The one package install script (`@parcel/watcher`, only needed for `--watch`) was not approved, because `npm run build` does not need it.
- Step 8 is still open: security review and your OK before any commit or push.

## Review
- **What changed:** `styles.css` is now generated by Tailwind v4 from `src/input.css` (tokens in `@theme`, a custom `narrow` variant for the old 860px breakpoint, and `btn`, `input`, `err` component classes with `@apply`). `index.html` and the class strings in `app.js` use utility classes. New files: `package.json`, `package-lock.json`, `src/input.css`. `.gitignore` now ignores `node_modules/`.
- **Docs used (Context7, `/websites/tailwindcss`):** CLI install and build, `@import "tailwindcss"`, `@theme`, `@source`, `source(none)`, `@apply` in `@layer components`, `focus-visible`, `forced-colors`, `aria-*` and `group-aria-*` variants, and `backdrop:`.
- **Matches the old look.** Before and after were compared on a numeric fingerprint of 23 elements and on screenshots at 1280px and 390px. Identical: heading, all buttons (48px, colours), day cells (123.5x151.4px), chips, today's numeral, dialog inputs, buttons, labels and heading.
- **Small intended differences:** table header row and hint text are 1px shorter (Tailwind's `text-sm` line height is 20px, not 21px); the notes box is 90px tall, not 75px (Tailwind's reset gives textareas the page line height); buttons now have an explicit 24px line height (heights unchanged at 48px).
- **Behaviour re-tested:** empty-submit validation (red "Error:" prefix, 2px red border, alert summary, focus on the first bad field), add, edit and delete with storage checks, Delete hidden in add mode, all 47 focusable controls show a ring (grid cells keep the inset ring), 390px (count badge instead of chips, 24px heading, 12px weekday labels, one-column time row) and 320px (no overflow, cells 42x56px).
- **Contrast unchanged** (same hex values): body 14.76, muted 6.02, other-month days 6.02, primary 6.70, chips and count badge 8.41, input border 3.66.
- **Security:** CSP is unchanged (`style-src 'self'`). The page has no inline styles and no `<style>` tags, and the console shows 0 errors. The lockfile resolves 59 packages, all from `registry.npmjs.org` with integrity hashes. The tools are dev dependencies only and are not shipped to visitors.
- **Not tested:** forced-colors rendering (the `forced-colors:` classes were checked in the generated CSS but not rendered), a real screen reader, Safari and Firefox.
- **Dropped on purpose:** the old `prefers-reduced-motion` rule. The app has no transitions or animations, so it had nothing to switch off. If you add motion later, use Tailwind's `motion-reduce:` variant.
- **Deploy note:** `styles.css` is committed, so GitHub Pages and Netlify need no build command. Netlify may now run `npm install` because `package.json` exists; that is harmless.

