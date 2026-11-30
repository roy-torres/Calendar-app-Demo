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
