# Calendar app (month view)

**Live demo:**
- Netlify: https://calendar-app-demo-2hnu.netlify.app
- GitHub Pages: https://roy-torres.github.io/Calendar-app-Demo/

A small month-view calendar built as a course exercise. Add, edit and delete events; they are saved in your browser. Plain HTML, CSS and JavaScript, with no libraries, no build step and no network calls.

## Features

- Month grid with Previous, Next and Today buttons. Today is marked with a filled circle.
- Add-event dialog (native `<dialog>`): title, date, optional start and end time, optional notes.
- Click a day to add an event, or pick an existing one from that day's list to edit or delete it. Delete asks for confirmation.
- Validation: title 1 to 80 characters, a valid date, end time after start time, notes up to 500 characters. Errors show next to the field and in one announced summary.
- Events are stored as JSON in `localStorage` (key `calendar.events.v1`). Corrupt or unavailable storage shows a notice instead of breaking the page.
- Responsive: on small screens each day shows an event count instead of event text.

## Accessibility

- WCAG AA contrast, measured (4.5:1 or better for text, 3:1 or better for input borders and focus rings).
- Every control is 48px tall; spacing follows a 4px grid.
- Keyboard: arrow keys move between days, Home and End jump to the start or end of the week, PageUp and PageDown change month. Enter opens a day, Escape closes the dialog and focus returns to the day.
- Grid role, labelled days, `aria-current` for today, `aria-required` and `aria-describedby` on fields, a forced-colors fallback, and `prefers-reduced-motion` respected.
- Not tested with a real screen reader or in Safari or Firefox.

## Security

- All text is written with `textContent`; there is no `innerHTML`, `eval` or inline script.
- A Content-Security-Policy `<meta>` allows only same-origin scripts and styles and blocks network requests.
- Events never leave your browser. There are no accounts, cookies or analytics.

## Run it locally

No build step. Any static server works:

```sh
python3 -m http.server 8765
# then open http://localhost:8765
```

## Files

- `index.html`: page shell, month grid, and the add/edit dialog
- `styles.css`: layout, 4px-grid spacing, responsive rules
- `app.js`: rendering, storage, validation, dialog and keyboard handling
- `tasks/todo.md`: the plan, acceptance criteria, test results and review
- `.claude/claude.md`: the project rules used while building it

## Limits

Out of scope: recurring events, week and day views, drag and drop, sync between devices, time zones, import and export.

Built with [Claude Code](https://claude.com/claude-code) as a working partner.
