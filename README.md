# Bitcoin Victoria Falls

Minimal community data website hosted on GitHub Pages.

- `index.html`: overview; `data.html`: education records; `meetups.html`: dedicated meetup records; `events.html`: upcoming lesson calendar.
- Our first Trezor Academy workshop took place in December 2026 with 22 students. Workshop attendance is tracked separately from graduates and meetups.
- Latest education updates show the three most recent dated workshops and cohorts. Set `graduationCohort` to the cohort number on a graduation meetup to show its ceremony date and attendance in place of the cohort entry.
- Update `data.json` for historical records. Overview figures and upcoming event HTML/ICS must also be updated when new data arrives.
- 323 graduates across 20 cohorts. Cohort 18: 31 graduates, September 2026, Solid Rock, Livingstone.
- Cohort 19: 3 graduates in Livingstone. Cohort 20: 9 graduates in Mukuni Village. Both cohorts completed lessons in October 2026. About 35 people attended the November graduation in Livingstone and about 42 attended the Mukuni graduation at Royal Mukuni Resort.
- BTC Map snapshot: 124 merchants on 10 October 2026. No embedded map.
- Meetup attendance counts visits, not unique people.

No build step. Serve the repository using any static HTTP server. GitHub Pages publishes main, root.


Meetups: 22 events and about 1,221 visits through November 2026. Solid Rock: 43 attendees; exact day unconfirmed.

`team.html`: co-founders Adam Cowperthwait and Humphrey Simwinga, merchant manager Michael Pelete, and community volunteers. Team names are also recorded in `data.json`.

Design: shared spacing and responsive layout in `styles.css`; Manrope for headings and people, Inter with tabular numerals for counts and dates. Meetup summaries explicitly cover records since 2025; 2024 records are unavailable.
