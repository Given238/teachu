# teach'u design reference

These HTML files are the approved mockups. They are the visual source of truth: match their layout, spacing, colours, fonts, copy and animations.

They are written in a mockup format (`<x-dc>`, `<sc-for>`, `<sc-if>`, `{{ holes }}` filled by a `renderVals()` class at the bottom). Treat that as pseudo-JSX: `<sc-for list="{{ items }}" as="x">` is `items.map(x => ...)`, `<sc-if value="{{ cond }}">` is `{cond && ...}`, and the demo data in `renderVals()` is sample data to replace with Supabase queries. Do not copy the mockup runtime itself.

## Page map
| Mockup | Route |
| --- | --- |
| pages/Book.html | /tutors/:id |
| pages/Calendar.html | /app/calendar |
| pages/Dashboard.html | /app |
| pages/Lessons.html | /app/lessons |
| pages/Login.html | /login |
| pages/Main.html | / |
| pages/Mascot.html | (reference only: mascot animations + palette) |
| pages/Resources.html | /app/resources |
| pages/Tutor.html | /app/tutor |
| pages/Tutors.html | /tutors |

## Tokens
- Fonts: Fredoka 500/600/700 (headings), Nunito 400/600/700/800 (body)
- Cream bg #FFF8EE · ink #2A1A24 · muted #5A4752 / #4A3A44 · border #F1DCCB · light pink #FFE4F2
- Primary button #B8277E with box-shadow 0 4px 0 #7A1450 · link #A01F6C
- Logo colours: red #EF4B4B (Matematika) · yellow #EDD33A (exams) · green #6BD81E (Kimia) · blue #52BBEA (Fisika) · purple #BE6FE0 (B. Inggris) · pink #EC64B8
- Subject tints: #FFC9C9 · #C4E9FA · #D3F5B8 · #E9D3F5 · exam #FDF1A8
- Radii: cards 22-28px, buttons 14-16px, pills 999px, Gumroad cards 6px with 2px ink border

## Assets
- assets/logo.png (transparent wordmark)
- assets/mascot/mascot.png (rainbow mascot; animations: bob, jump, wiggle, shake - see pages/Mascot.html)
