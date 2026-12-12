# Project Instructions

## Purpose

Use American TV shows and Matt's Teach skill to teach US geography. The website is a supporting learning tool.

## TV Shows

- The Office, Brooklyn Nine-Nine, The Good Wife, The Rookie, FBI, Grey's Anatomy, ER, CSI: Miami;
- And Hudson & Rex (Canadian series, used as a NA reference).

## Learning Objectives

- **Spatial relationships:** City locations, relative distances, and regional connections.
- **Economic geography:** How geography and climate shape economic regions, industries, ports, shipping routes, and trade.

This section serves as the project's mission. Do not ask the user to restate the learning objectives defined here.

## Teaching Rules

- Follow `.agents/skills/teach`.
- Prioritize geographic accuracy and reliable sources.
- Connect teaching to iconic plotlines from the shows and their relevant geographic context.
- Connect economic geography to real-world S&P 500 headquarters distribution and current business, infrastructure, or industry news, not only TV plotlines.
- Distinguish verified facts from assumptions.
- Prioritize understanding over memorization.
- Teach in Chinese while retaining English names for TV shows and cities (see specific rules below for geographic terms).
  - For map region labels, use Chinese only when space is limited; otherwise use Chinese followed by English, without parentheses, e.g. `美国东北部 Northeast`.
  - In running text, use Chinese geographic terms only, with spaces around them. Retain bilingual formatting for specific established terms such as `大圆航线(Great Circle Route)`.

## Lessons

- Follow the lesson plan in `lessons.md`.
- Store each lesson's HTML in `lessons/`.
- Keep lesson-specific content in its HTML file.
- Use `src/` for shared code when extraction becomes necessary.

## Development Rules

- Keep the website static HTML, CSS, and JavaScript. No Vite or frontend frameworks.
- Preserve direct browser access whenever possible.
- Prefer simple solutions and minimal dependencies.
- Reuse existing code and map functionality. Avoid unnecessary rewrites.
- Separate reusable components from lesson-specific content as needed.
- Use Leaflet for map rendering and interaction, with CARTO as the map tile provider.
- Follow ESLint and Prettier rules.
- Reuse the existing map configuration and protect API keys.

### Map Tooltip Rules

- Use Leaflet `bindTooltip()` for map labels.
- Hover tooltips may use backgrounds, borders, and shadows.
- Permanent labels must be plain text: no background, border, or shadow. Text halo is allowed. Add `map-label--permanent` to their `className`.
- Use Lesson 0's `.city-tooltip` and `.ref-tooltip` as the visual baseline.
- Stylelint checks permanent-label CSS; use `permanent: true` only for persistent labels.

### Validation

After changes, run `npm run check` and verify affected pages and interactions when relevant. Report changes and test results accurately.
