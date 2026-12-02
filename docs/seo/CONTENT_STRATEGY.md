# Content strategy

## Cluster

The home page (the event) is the hub. The guide and five track pages link to it and to each other; the home page links to all of them from the tracks list and footer.

## Built

| URL | Target keyword | Intent | Title / H1 / description | Outline | Conversion |
|---|---|---|---|---|---|
| `/tracks/*` (5 pages) | `<theme> hackathon` | Themed event | In `src/lib/trackGuides.ts` | Coverage, areas, ideas, 24-hour scoping, mistakes, data sources | Add to calendar |
| `/guides/24-hour-virtual-hackathon` | 24 hour virtual hackathon guide | Preparation | In the page file | Schedule, setup, hour plan, judging, submission | Add to calendar, choose a track |

Please have someone who knows each field review the track pages, and confirm the hour-by-hour plan and "round 1" advice match how judging will run.

## Planned, only when there is real material

### Free online hackathon for students
- URL `/guides/free-online-hackathon-for-students`; keyword "free online hackathon for students"; intent: can I join, and what do I need.
- Title: Free Online Hackathon for Students 2027 | Hack On-Line
- Description: Who can join Hack On-Line 2027 as a student, what it costs, how teams work and how to take part from your college.
- H1: A free online hackathon for students
- Outline: eligibility, cost, solo and team entry, balancing classes, beginner path, certificates (only if offered).
- Links: home, preparation guide, tracks. Conversion: registration.

### Results and project showcase (after 28 February)
- URL `/2027/results`; keyword "Hack On-Line 2027 winners".
- Title: Hack On-Line 2027 Results and Winning Projects
- Description: Winning teams and projects from Hack On-Line 2027, across five tracks.
- H1: Hack On-Line 2027 results
- Outline: winners, project links and write-ups (with permission), judging notes.
- Links: home, tracks. Conversion: interest in the next edition. This is the strongest source of earned links.

### Registration instructions (when registration opens)
- Prefer a section on the home page over a new page.

## Deliberately not built

- "Online hackathons in 2027": worthwhile only as a maintained, honest list of other events.
- A separate "24-hour hackathon" article: it would duplicate the guide.
- Separate theme articles beside the track pages: they would compete with them.

## Calendar

| When | Publish |
|---|---|
| December | Deploy this work; announce on social channels |
| January | Student page; registration details |
| February | Judge and mentor introductions (with consent) |
| March | Results and showcase |
