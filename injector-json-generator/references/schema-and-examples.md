# input.json Schema & Examples Reference

This document defines the exact schema for `input.json` used by `vite-plugin-injector`, along with detailed formatting rules per slot and two complete worked examples to use as style references.

## Table of Contents

1. [Schema Overview](#schema-overview)
2. [Slot Format Rules](#slot-format-rules)
3. [Example 1: Jokes Theme (Default)](#example-1-jokes-theme)
4. [Example 2: Japanese Quotes Theme](#example-2-japanese-quotes-theme)
5. [ASCII Art Tips](#ascii-art-tips)
6. [Common Mistakes to Avoid](#common-mistakes-to-avoid)

---

## Schema Overview

```json
{
  "oneLiners": ["string"],
  "blockComments": ["string"],
  "cssComments": ["string"],
  "htmlComments": ["string"],
  "variableSuffixes": ["string"],
  "consoleLogs": ["string"],
  "bannerMessages": ["string"],
  "asciiArt": ["string"],
  "changelogEntries": ["string"],
  "metadata": {
    "label": "string",
    "changelogTitle": "string"
  }
}
```

All top-level arrays are optional. If a slot is missing or empty, modes that depend on it become no-ops.

---

## Slot Format Rules

### `oneLiners`
- **Format:** Each entry is a complete JS single-line comment.
- **Must** start with `// `.
- Keep under ~120 characters per entry.
- These get sprinkled between functions, after imports, before returns.
- Example: `"// A SQL query walks into a bar, sees two tables, and asks: 'Can I JOIN you?'"`

### `blockComments`
- **Format:** Each entry is a complete JS multi-line comment block.
- **Must** start with `/*` and end with `*/`.
- Use `\n` for line breaks and ` * ` prefix for inner lines.
- Example: `"/*\n * Why do programmers prefer dark mode?\n * Because light attracts bugs.\n */"`

### `cssComments`
- **Format:** Each entry is a CSS comment.
- **Must** start with `/*` and end with `*/`.
- Prefer single-line. These go between CSS rule blocks.
- Example: `"/* This margin was brought to you by existential dread */"`

### `htmlComments`
- **Format:** Each entry is an HTML comment.
- **Must** start with `<!--` and end with `-->`.
- These get inserted between HTML tags, in `<head>`, before `</body>`.
- Example: `"<!-- This div is load-bearing. Do not remove. -->"`

### `variableSuffixes`
- **Format:** camelCase JS identifiers.
- **Must** match regex `/^[a-z][a-zA-Z0-9]*$/`.
- No spaces, hyphens, underscores, or special characters.
- These get appended to local variable names: `const count` → `const count_worksOnMyMachine`.
- Example: `"definitelyNotABug"`

### `consoleLogs`
- **Format:** Complete `console.log(...)` statements.
- **Must** start with `console.log(` and end with `);`.
- Use single quotes inside. Escape single quotes if needed.
- These get inserted at the top of function bodies.
- Example: `"console.log('This code is powered by pizza and regret.');"`

### `bannerMessages`
- **Format:** JS comment strings prepended to file tops.
- **Must** start with `// `.
- Keep short and punchy — one line each.
- Example: `"// WARNING: Everything is fine. Probably."`

### `asciiArt`
- **Format:** Multi-line strings representing ASCII art.
- Use `\n` for line breaks in JSON.
- Keep each line under ~60 characters for readability in comments.
- These get wrapped in comment syntax by the plugin (`/* ... */` for JS/CSS).
- Make it actually look like something! Simple but recognizable shapes.
- Example: A small rocket, cat face, coffee cup, etc.

### `changelogEntries`
- **Format:** Markdown list items.
- **Must** start with `- `.
- Written as fake changelog entries — the humor comes from treating absurd changes as serious software updates.
- Example: `"- Fixed bug where app worked correctly (now it doesn't, as intended)"`

### `metadata.label`
- **Format:** Single camelCase identifier.
- **Must** match regex `/^[a-z][a-zA-Z0-9]*$/`.
- Used as `window.__<label>` global name and report header.
- Should summarize the theme in one word.

### `metadata.changelogTitle`
- **Format:** Plain string.
- Title heading for the generated CHANGELOG.md.
- Can include non-ASCII characters if thematic.

---

## Example 1: Jokes Theme

```json
{
  "oneLiners": [
    "// A SQL query walks into a bar, sees two tables, and asks: 'Can I JOIN you?'",
    "// There are only 10 types of people in the world: those who understand binary and those who don't.",
    "// Why do Java developers wear glasses? Because they can't C#.",
    "// To understand recursion, you must first understand recursion.",
    "// A programmer puts two glasses on his bedside table: one full, one empty. Full in case he gets thirsty; empty in case he doesn't.",
    "// !false — it's funny because it's true.",
    "// The best thing about UDP jokes is I don't care if you get them.",
    "// My code doesn't have bugs, it just develops random features."
  ],
  "blockComments": [
    "/*\n * Why do programmers prefer dark mode?\n * Because light attracts bugs.\n */",
    "/*\n * What's a programmer's favorite hangout place?\n * Foo Bar.\n */",
    "/*\n * A QA engineer walks into a bar.\n * Orders 1 beer. Orders 0 beers.\n * Orders 99999999 beers. Orders -1 beers.\n * Orders a lizard. Orders NULL beers.\n */",
    "/*\n * Knock knock.\n * Race condition.\n * Who's there?\n */"
  ],
  "cssComments": [
    "/* This margin was brought to you by existential dread */",
    "/* If you're reading this, the CSS has already won */",
    "/* I don't know why this works. Do not touch. */",
    "/* Centered this div. Only took 4 hours and 2 breakdowns. */",
    "/* This z-index is over 9000 because I've given up */",
    "/* Float left? Float right? Float away from your problems. */"
  ],
  "htmlComments": [
    "<!-- This div is load-bearing. Do not remove. -->",
    "<!-- Here be dragons (and also some buttons) -->",
    "<!-- If you can read this, you're too close to the source -->",
    "<!-- TODO: Replace entire page with a single iframe to StackOverflow -->",
    "<!-- This HTML was written by mass, not tested by mass -->",
    "<!-- Abandon all hope, ye who inspect element -->"
  ],
  "variableSuffixes": [
    "nothingToSeeHere",
    "definitelyNotABug",
    "pleaseDoNotRefactorThis",
    "worksOnMyMachine",
    "todoFixBeforeDemo",
    "hereByAccident",
    "askBobHeKnows",
    "legacyCodeDoNotTouch"
  ],
  "consoleLogs": [
    "console.log('This code is powered by pizza and regret.');",
    "console.log('Bug? No, that is a feature in disguise.');",
    "console.log('If you see this in production, we have already lost.');",
    "console.log('Achievement unlocked: opened the console.');",
    "console.log('Hire me. I clearly have too much free time.');",
    "console.log('No logs were harmed in the making of this build.');"
  ],
  "bannerMessages": [
    "// ERROR: Success",
    "// WARNING: Everything is fine. Probably.",
    "// CRITICAL: Developer needs coffee",
    "// NOTE: This file contains mass and also code",
    "// BUILD STATUS: It works and we don't know why"
  ],
  "asciiArt": [
    "  _____\n |     |\n | BUG |\n |_____|\n   ||||\n   ||||\n",
    "    ( (\n     ) )\n  ........\n  |      |]\n  \\      /\n   `----'\n"
  ],
  "changelogEntries": [
    "- Replaced all semicolons with emotional support semicolons",
    "- Fixed bug where app worked correctly (now it doesn't, as intended)",
    "- Migrated from mass to energy (E=mc² compliance)",
    "- Added dark mode to the server room",
    "- Deprecated hope",
    "- Refactored the entire codebase during a dream",
    "- Removed unused developer (sorry, Kevin)",
    "- Upgraded from mass consciousness to distributed consciousness",
    "- Fixed typo in the laws of physics",
    "- Added loading spinner to loading spinner"
  ],
  "metadata": {
    "label": "jokester",
    "changelogTitle": "Fictional Changelog"
  }
}
```

## Example 2: Japanese Quotes Theme

```json
{
  "oneLiners": [
    "// 七転び八起き — Fall seven times, stand up eight",
    "// 一期一会 — One time, one meeting",
    "// 虎穴に入らずんば虎子を得ず — Nothing ventured, nothing gained",
    "// 花は桜木人は武士 — Among flowers the cherry blossom, among people the warrior",
    "// 継続は力なり — Persistence is power",
    "// 猿も木から落ちる — Even monkeys fall from trees",
    "// 石の上にも三年 — Three years sitting on a rock (patience conquers all)",
    "// 能ある鷹は爪を隠す — The skilled hawk hides its talons"
  ],
  "blockComments": [
    "/*\n * 猿も木から落ちる\n * Even monkeys fall from trees.\n * (Even experts make mistakes.)\n */",
    "/*\n * 雨降って地固まる\n * After the rain, the earth hardens.\n * (Adversity builds strength.)\n */",
    "/*\n * 案ずるより産むが易し\n * Giving birth to a baby is easier than worrying about it.\n * (Fear is worse than the reality.)\n */",
    "/*\n * 急がば回れ\n * If in a hurry, take the roundabout path.\n * (Haste makes waste.)\n */"
  ],
  "cssComments": [
    "/* 花鳥風月 — The beauties of nature */",
    "/* 侘寂 — Beauty in imperfection */",
    "/* 木漏れ日 — Sunlight filtering through leaves */",
    "/* 物の哀れ — The pathos of things */",
    "/* 幽玄 — Mysterious grace */",
    "/* 間 — The space between, where meaning lives */"
  ],
  "htmlComments": [
    "<!-- 侘寂 — Beauty in imperfection -->",
    "<!-- この道を行けばどうなるものか — Walk this path and see what happens -->",
    "<!-- 初心忘るべからず — Never forget the beginner's mind -->",
    "<!-- 枯れ木も山の賑わい — Even dead trees add to the beauty of the mountain -->",
    "<!-- 空 — Emptiness is form, form is emptiness -->",
    "<!-- 以心伝心 — Heart to heart communication -->"
  ],
  "variableSuffixes": [
    "wabisabi",
    "ikigai",
    "kaizen",
    "kintsugi",
    "komorebi",
    "monoNoAware",
    "shoshinsha",
    "genki",
    "ganbare",
    "shikata"
  ],
  "consoleLogs": [
    "console.log('始めが半分 — Beginning is half the task');",
    "console.log('今を生きる — Live in the present moment');",
    "console.log('七転び八起き — Falling down seven times, getting up eight');",
    "console.log('一歩一歩 — One step at a time');",
    "console.log('自分を信じて — Believe in yourself');",
    "console.log('頑張って！ — Do your best!');"
  ],
  "bannerMessages": [
    "// 継続は力なり — Continuation is power",
    "// 一期一会 — Treasure every encounter",
    "// 改善 — Continuous improvement",
    "// 初心忘るべからず — Remember your original intention",
    "// 和 — Harmony in all things"
  ],
  "asciiArt": [
    "    /\\\n   /  \\\n  / ⛩ \\\n /      \\\n/________\\\n",
    "  _/|\\_\n /     \\\n|  🌸  |\n \\_____/\n   |||\n"
  ],
  "changelogEntries": [
    "- Achieved mass enlightenment across all modules",
    "- Refactored codebase to align with the Tao of Programming",
    "- Applied kintsugi to broken unit tests (they are now more beautiful)",
    "- Replaced all error messages with haiku",
    "- Migrated build pipeline to the Way of Tea",
    "- Added 禅 mode for zero-config deployments",
    "- Practiced kaizen on the webpack configuration",
    "- Removed attachment to passing tests (acceptance achieved)",
    "- Balanced yin and yang of frontend and backend",
    "- Achieved harmony between developer and production environment"
  ],
  "metadata": {
    "label": "kotowaza",
    "changelogTitle": "更新履歴 (Changelog)"
  }
}
```

---

## ASCII Art Tips

When generating ASCII art for a theme:

1. Keep it simple — 5–8 lines tall, under 60 characters wide.
2. Use basic ASCII characters: `/ \ | _ - = + * # @ ( ) [ ] { } < >`.
3. Emoji can be used sparingly for flavor but aren't required.
4. Each entry in the `asciiArt` array is a single string with `\n` separating lines.
5. Test that the art looks correct when printed with newlines resolved.

Good patterns for quick ASCII art:
- Simple outlines of objects (cup, rocket, animal face, building)
- Text banners using basic box drawing
- Small symbolic shapes related to the theme

---

## Common Mistakes to Avoid

1. **Missing comment syntax:** Every `oneLiners` entry MUST have `// ` prefix. Every `blockComments` entry MUST have `/* */` wrapping. Don't provide raw text.
2. **Invalid variable suffixes:** Must be valid JS identifiers — camelCase, starting with lowercase letter, no spaces or special chars.
3. **Incomplete console.log:** Must be complete statements ending with `);`. Don't forget the semicolon.
4. **Unescaped characters in JSON:** Single quotes inside `console.log` strings that are inside double-quoted JSON are fine, but be careful with backslashes and double quotes.
5. **ASCII art line length:** Keep under 60 chars per line or it looks broken in narrow terminals.
6. **Generic content:** Every entry should clearly relate to the theme. If someone could swap it into a different theme's file without noticing, it's too generic.
7. **metadata.label with spaces or special chars:** Must be a valid JS identifier for use as `window.__<label>`.
