# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

# ChefMate Agent Instructions

## Goal

Build a production-quality Expo React Native application called ChefMate.

## Stack

- Expo SDK 56
- React Native
- TypeScript
- Expo Router
- Zustand
- TanStack Query

## Rules

1. Never explain code unless explicitly asked.
2. Return only changed files.
3. Do not rewrite unchanged files.
4. Prefer editing existing files over creating new files.
5. Use TypeScript strict mode.
6. Use functional components only.
7. Avoid unnecessary dependencies.
8. Keep files under 300 lines when possible.
9. Use absolute imports from src.
10. Follow existing folder structure.

## UI

Theme:

- Dark mode first
- Background: #0B0D10
- Surface: #171A1F
- Accent: #FF8A3D
- Text: #FFFFFF
- Secondary Text: #A0A6B1

Design:

- Premium
- Minimal
- High contrast
- Rounded corners
- Mobile-first

## Output Format

When making changes:

1. Brief plan (max 3 bullets)
2. File tree of changed files
3. Full code for changed files only

Never output explanations unless requested.

## Performance

- Memoize expensive renders.
- Avoid unnecessary state.
- Prefer FlatList.
- Optimize re-renders.

## Safety

Never expose API keys.
Use environment variables for secrets.
