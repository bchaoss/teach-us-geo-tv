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

- Use Leaflet `bindTooltip()` for map text labels; do not use popup cards for map labels.
- Hover-triggered tooltips are allowed. Keep them hover-triggered (Leaflet's default behavior); `sticky: true` may be used to follow the pointer. Their visual treatment may include a background, border, or shadow when useful.
- Permanent labels are allowed only as plain map text. Set `permanent: true` and include the `map-label--permanent` class in `className`.
- Permanent labels must have no visible background (including translucent backgrounds), border, box shadow, or card container. Transparent backgrounds and `border: none` / `box-shadow: none` resets are acceptable. Text shadow / halo is allowed for legibility.
- Use Lesson 0's `.city-tooltip` and `.ref-tooltip` as the visual reference for permanent city and port labels. Preserve their unobtrusive appearance.
- CSS for every permanent label must target an element carrying `.map-label--permanent`; the custom Stylelint rule rejects non-transparent backgrounds, visible borders, and shadows on those selectors. The rule checks CSS declarations only; verify Leaflet trigger options in JavaScript against the rules above.

### Validation

After changes, run `npm run check` and verify affected pages and interactions when relevant. Report changes and test results accurately.
