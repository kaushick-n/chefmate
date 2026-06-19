# ChefMate Project Memory & Handoff Audit

This document is a comprehensive, production-quality project audit and handoff memory guide for the ChefMate application. It details every aspect of the project's current status, architecture, code structure, frontend features, and development rules to ensure an incoming developer can immediately continue development without reading the codebase from scratch.

---

# 1. Executive Summary

- **Project Name**: ChefMate
- **Project Purpose**: A smart culinary assistant app designed to help users minimize food waste and find inspiration by generating customized recipes based on whatever ingredients they currently have available in their kitchen.
- **Main Problem Being Solved**: Food waste and the daily cognitive load of deciding what to cook with random or leftover ingredients in the pantry/fridge.
- **Target Users**: Home cooks, busy professionals, students, budget-conscious households, and eco-conscious individuals looking to reduce food waste.
- **Core Value Proposition**: Users can enter a comma-separated list of ingredients they own, select a culinary style (cuisine), and instantly generate a beautifully formatted, structured, step-by-step recipe tailored precisely to their inputs. It also features a conversational Chef AI to answer direct culinary questions.
- **Current Development Status**: 
  - The application is in the **early-stage UI/UX prototype and core structure** phase.
  - Basic client-side Expo SDK 56 skeleton is established.
  - The layout, routing, main UI themes, and basic navigation are operational.
  - The core user interface screens (Home, Recipe Detail, AI Chat Placeholder) are implemented using mock/static data.
  - Deep backend integrations, real AI APIs, databases, authentication, and state stores are stubbed or configured in dependencies (`package.json`) but not yet wired to production endpoints.

---

# 2. High-Level Architecture

### System Architecture
ChefMate is built as a **cross-platform mobile application** using Expo SDK 56 and React Native. It uses file-based routing via `expo-router`.

```
                  ┌──────────────────────────────┐
                  │      React Native Client     │
                  │        (Expo SDK 56)         │
                  └──────┬────────────────┬──────┘
                         │                │
             (UI / Safe Area)        (Zustand / Query)
                         ▼                ▼
                  ┌──────────────┐ ┌──────────────┐
                  │ Expo Router  │ │ Shared State │
                  │  Navigation  │ │  (Mock Data) │
                  └──────────────┘ └──────────────┘
```

### Application Flow
1. **Home Screen**: User types ingredients in a multiline text area and selects an optional cuisine.
2. **Action**: User taps "Generate Recipe".
3. **Transition**: The router pushes `/recipe` onto the stack using a slide animation.
4. **Recipe Screen**: Shows the details of the generated recipe (title, cuisine, duration, servings, ingredients, instructions, and nutrition breakdown).
5. **Secondary Navigation**:
   - Save/Bookmark the recipe (toggles local favorite status state).
   - "Chat with Chef AI" pushes `/chat` screen.
   - Back arrow returns to Home.

### Client-Server Interactions
- **Current State**: Entirely offline/local mock-driven. The screens render hardcoded data defined inside the respective file scopes (e.g. `RECENT_RECIPES` on `index.tsx`, `RECIPE` mock details on `recipe.tsx`).
- **Target State**: Client calls a backend server or directly integrations with an AI completion service (like OpenAI or Gemini API) using `axios` and `@tanstack/react-query` to fetch dynamic recipes and support chat dialogue.

### External Services Used
- **Expo Application Services (EAS)**: Configured in `app.json` for cloud builds and OTA updates. Project ID: `5318ed98-e876-4b5f-a896-21911d123ee3`.
- **Google Fonts / Expo Icons**: System default fonts and emoji glyphs for minimalist, premium design.

### Data Flow Diagram (Textual)
```
[User Input: Ingredients & Cuisine Chip Selection]
                     │
                     ▼ (handleGenerate / router.push)
         [Navigate to /recipe Screen]
                     │
       ┌─────────────┴─────────────┐
       ▼                           ▼
[Render Static Mock Recipe]   [Wait for AI Chat Request]
                                   │
                                   ▼ (handleChat / router.push)
                       [Navigate to /chat Screen]
```

---

# 3. Complete Feature Inventory

### Feature 1: Ingredient Input & Kitchen Audit
- **Purpose**: Let users type in a free-form list of ingredients they currently have on hand.
- **User Flow**: User opens the app -> Focuses the "What's in your kitchen?" card -> Types ingredients (e.g., "Chicken, onions, tomatoes").
- **Screens Involved**: `index.tsx` (Home Screen)
- **API Endpoints Involved**: None (Client-side state only).
- **Database Tables Involved**: None.
- **Components Involved**: `TextInput`, standard wrapper `View`.
- **Business Rules**: 
  - Standard multiline text input.
  - Displays placeholder text "Chicken, onions, tomatoes..." if empty.
- **Edge Cases**: Empty input or extremely long inputs. Currently, the "Generate Recipe" button routes to the static recipe page regardless of the text input contents.
- **Current Implementation Status**: **Fully implemented visual UI shell with React state hook.**

### Feature 2: Cuisine Selection Chip Bar
- **Purpose**: Refine recipe generation to a specific culinary style.
- **User Flow**: User scrolls horizontally through cuisine chips -> Taps a cuisine to select/toggle it.
- **Screens Involved**: `index.tsx` (Home Screen)
- **API Endpoints Involved**: None.
- **Database Tables Involved**: None.
- **Components Involved**: `CuisineChip` (memoized functional component).
- **Business Rules**:
  - Tapping a chip selects it.
  - Tapping the same chip again deselects it (toggle behavior).
  - Multi-select is not supported; only one cuisine can be selected at a time.
- **Edge Cases**: None (static list of cuisines: Indian, Italian, Chinese, Mexican, Korean).
- **Current Implementation Status**: **Fully implemented and interactive.**

### Feature 3: Recipe Details Presentation
- **Purpose**: Render steps, ingredients, preparation metadata, and nutrition metrics in a clean readable structure.
- **User Flow**: User clicks "Generate Recipe" or any recent recipe card -> Navigates to `/recipe` -> Scrolls through sections.
- **Screens Involved**: `recipe.tsx` (Recipe Detail Screen)
- **API Endpoints Involved**: None.
- **Database Tables Involved**: None.
- **Components Involved**: `InfoPill`, `NutritionItem`, `ScrollView`, `StatusBar`, Floating Action Buttons (FAB).
- **Business Rules**:
  - Displays: Header navigation bar, Hero card with emoji and title, preparation metadata pills (duration, difficulty, servings), horizontal nutrition bar, ingredient checklist list, and chronological numbered instructions.
- **Edge Cases**: Overflowing instruction text, platform-specific safe area safe offsets (uses `react-native-safe-area-context` inset helpers).
- **Current Implementation Status**: **Completed using static mock data (Butter Chicken Masala).**

### Feature 4: Recent Recipes List
- **Purpose**: Display a historic log of previously generated or visited recipes.
- **User Flow**: User scrolls down on the Home screen -> Sees cards of past creations -> Taps a card to navigate back to its recipe detail view.
- **Screens Involved**: `index.tsx` (Home Screen)
- **API Endpoints Involved**: None.
- **Database Tables Involved**: None.
- **Components Involved**: `RecipeCard` (memoized), `FlatList`.
- **Business Rules**:
  - Displays recipe title, cuisine badge, emoji, duration, and difficulty.
  - Non-scrollable flat list (nested in the root vertical `ScrollView`).
- **Edge Cases**: Large list handling is currently prevented as the list is a hardcoded array of 3 recipes (`RECENT_RECIPES`).
- **Current Implementation Status**: **Fully implemented UI components with static mock data.**

### Feature 5: Save & Favorite Recipe
- **Purpose**: Let users save recipes they like for quick retrieval.
- **User Flow**: User is on Recipe Screen -> Taps the heart button in navigation bar or bottom bar -> The heart turns filled and the save state toggles.
- **Screens Involved**: `recipe.tsx` (Recipe Detail Screen)
- **API Endpoints Involved**: None.
- **Database Tables Involved**: None.
- **Components Involved**: `TouchableOpacity`, custom styling.
- **Business Rules**: Toggles client state (`saved` / `!saved`). The UI updates immediately using the theme accent color.
- **Edge Cases**: No persistent storage integration yet.
- **Current Implementation Status**: **Interactive UI-state toggle, no database or file persistence yet.**

### Feature 6: Chef AI Conversational Agent
- **Purpose**: Engage in text dialogue to modify a generated recipe or ask general cooking questions.
- **User Flow**: User clicks "💬 Chat with Chef AI" on recipe screen -> Screen slides to AI Chat screen.
- **Screens Involved**: `chat.tsx`
- **API Endpoints Involved**: None.
- **Database Tables Involved**: None.
- **Components Involved**: Basic text layout placeholder.
- **Business Rules**: Placeholder screen displaying "AI Chat Screen".
- **Edge Cases**: Unwired logic.
- **Current Implementation Status**: **Skeleton / Placeholder only.**

---

# 4. Frontend Breakdown

### Screen 1: Root Layout (`_layout.tsx`)
- **Route**: Root entry point (`/`)
- **Purpose**: Configures global application screen stack, styling, and navigation animation.
- **Components Used**: `Stack` (from `expo-router`).
- **State Management**: None.
- **User Interactions**: Handles screen transition system.
- **Validation Rules**: None.
- **Dependencies**: `expo-router`.

### Screen 2: Home Screen (`index.tsx`)
- **Route**: `/`
- **Purpose**: Primary dashboard for ingredient entry, cuisine selection, navigation to recipe generator, and recent recipe history display.
- **Components Used**:
  - `CuisineChip` (Memoized inline functional component)
  - `RecipeCard` (Imported from components folder)
  - `FlatList`, `ScrollView`, `TextInput`, `TouchableOpacity`, `StatusBar`
- **State Management**:
  - Local `ingredients` text state (string).
  - Local `selectedCuisine` state (`Cuisine | null`).
- **User Interactions**:
  - Text input for kitchen items.
  - Horizontal selection of cuisines.
  - Tapping "Generate Recipe" button.
  - Tapping a recent recipe card.
- **Validation Rules**: No strict validation. The action button proceeds even if no text is inputted.
- **Dependencies**: `expo-router`, `react`, `react-native`, `src/theme/colors`.

### Screen 3: Recipe Detail Screen (`recipe.tsx`)
- **Route**: `/recipe`
- **Purpose**: Provides detailed layout of ingredients, cooking steps, difficulty indicators, serving count, and nutritional facts.
- **Components Used**:
  - `InfoPill` (Displays preparation details: `⏱`, `📊`, `🍽`)
  - `NutritionItem` (Displays label/value pairs for nutrients: Calories, Protein, Carbs, Fat, Fibre)
  - `ScrollView`, `StatusBar`, `TouchableOpacity`, `View`
- **State Management**:
  - Local state `saved` (boolean) to track if the recipe has been favorited.
- **User Interactions**:
  - Tap back arrow (calls `router.back()`).
  - Tap heart/bookmark in top navigation bar or bottom toolbar (toggles save state).
  - Tap "Chat with Chef AI" floating button (calls `router.push('/chat')`).
- **Validation Rules**: None.
- **Dependencies**: `react-native-safe-area-context` for dynamic safe area calculations on native devices, `expo-router`.

### Screen 4: Chat Screen (`chat.tsx`)
- **Route**: `/chat`
- **Purpose**: Conversation interface for asking custom instructions and chat assistance.
- **Components Used**: `Text`, `View`.
- **State Management**: None.
- **User Interactions**: None.
- **Validation Rules**: None.
- **Dependencies**: `react-native`.

---

# 5. Backend Breakdown

**Current Backend Status**: There is **no custom backend** implemented in the repository. The project functions purely as a client-side Expo App. 
- In future milestones, an API controller layer would connect client axios/Query calls to a server (e.g. Express, Next.js API Routes, or Firebase Cloud Functions).
- For now, backend logic is non-existent.

---

# 6. Database Design

**Current Database Status**: There are **no databases** integrated into the codebase. 
- All application states and content data are mocked or stored in standard React transient state hooks.
- Persisting user data will require configuring a SQL/NoSQL schema or adopting local SQLite/Secure Store layers.
- In `package.json`, `expo-secure-store` is available, which will allow secure storage of small JSON payloads or API tokens.

---

# 7. API Documentation

There are **no API endpoints** declared or implemented inside this codebase. 
- Real REST or GraphQL connections will need to be written. 
- Client-side code contains placeholders for HTTP libraries (`axios` and `@tanstack/react-query`) ready for these connections.

---

# 8. Authentication & Authorization

- **Login / Signup Flow**: Not implemented.
- **Session/Token Handling**: `expo-secure-store` is listed as a project dependency to store user session authentication tokens safely once the login flows are developed.
- **User Roles & Permissions**: Not implemented.

---

# 9. AI Features

- **Model & Provider**: Stubbed. The implementation plans suggest eventual support for LLMs (like OpenAI GPT or Google Gemini) to perform ingredient parsing and recipe construction.
- **Prompt Flow**: Currently, inputting ingredients at `index.tsx` is only mapped to a route push to `recipe.tsx`, bypassing a prompt construction pipeline.
- **RAG / Vector Database**: None.

---

# 10. Third-Party Integrations

### Expo SDK & Ecosystem
- **Purpose**: Native platform abstraction, splash screens, routing, and core systems.
- **Configuration & Usage**:
  - `expo-router` for layout configurations and file-based route pushes.
  - `expo-splash-screen` for pre-loading state splash animation rendering.
  - `expo-status-bar` to manipulate device-native status bar visibility and light themes.
  - `react-native-safe-area-context` to safely insert margins around device notches/bottom bars.
  - `react-native-reanimated` for smooth performance animations.

---

# 11. Folder Structure Analysis

```
chefmate/
├── .claude/                   # Internal environment state / cache
├── .git/                      # Version control history
├── .vscode/                   # VS Code editor settings and extensions configuration
│   ├── extensions.json        # Recommended extensions list (e.g. expo-tools)
│   └── settings.json          # Formatting & import organization hooks on save
├── assets/                    # Image assets, icons, and launcher structures
│   ├── expo.icon              # Expo build metadata for iOS icon target
│   └── images/                # Asset storage for UI screens
│       ├── tabIcons/          # PNG files representing footer navigation items
│       └── *.png              # Adaptive icons, logo assets, and splash screens
├── src/                       # Application code root
│   ├── app/                   # File-based navigation structure
│   │   ├── _layout.tsx        # Top-level Stack Router layout
│   │   ├── chat.tsx           # AI chat conversation workspace screen
│   │   ├── index.tsx          # ChefMate Home Screen (ingredients input & cuisine list)
│   │   └── recipe.tsx         # Detailed step-by-step recipe display screen
│   ├── components/            # Shared reusable UI elements
│   │   └── RecipeCard.tsx     # Display component for individual recipe summaries
│   └── theme/                 # Global UI style values
│       └── colors.ts          # Core styling variables (Dark background theme colors)
├── .gitignore                 # Files excluded from git
├── AGENTS.md                  # Detailed rules and parameters for AI workspace agents
├── CLAUDE.md                  # Simple metadata referring to AGENTS.md
├── LICENSE                    # MIT license details
├── README.md                  # App startup guide and documentation
├── app.json                   # Main configuration manifest for Expo runtime
├── package-lock.json          # Locked dependency manifest tree
├── package.json               # Defined script runner commands and dependencies
└── tsconfig.json              # TypeScript compilation rules and absolute aliases (@/*)
```

---

# 12. Environment Variables

There are currently **no environment variables** declared, and no `.env` files are stored in the root workspace. 
- In the future, a `.env` file should be generated for custom API keys.
- `.env*.local` is explicitly ignored inside the `.gitignore`.

---

# 13. Business Logic Rules

1. **Dark Mode First Theme Enforcement**:
   - The app uses a dark palette defined in `src/theme/colors.ts`:
     - Background: `#0B0D10`
     - Surface: `#171A1F`
     - SurfaceElevated: `#1E2229`
     - Accent: `#FF8A3D` (Orange theme accent)
     - AccentMuted: `rgba(255, 138, 61, 0.15)`
     - Text: `#FFFFFF`
     - TextSecondary: `#A0A6B1`
     - Border: `rgba(255, 255, 255, 0.08)`
2. **Cuisine Chip Selection**:
   - A single-select strategy where picking a cuisine updates the input filter. Selecting the same cuisine deselects it.
3. **Route Handling**:
   - All navigation routes slide left-to-right (`animation: 'slide_from_right'`) as declared in `_layout.tsx`.
4. **Performance Memoization**:
   - High-render components (`RecipeCard`, `CuisineChip`) must be memoized using React's `memo` function to optimize list re-renders.

---

# 14. Known Bugs

- **State Persistence**: The bookmark/save flag is localized to the component state and clears immediately when navigating back.
- **Chat Screen Missing Details**: The `/chat` screen contains no actual user interface besides a static text element ("AI Chat Screen").
- **Ingredients List Formatting**: The Home screen ingredients textbox is unvalidated; clicking generate passes no query parameters to the recipe details screen, meaning it always shows the static mock recipe (Butter Chicken Masala).

---

# 15. Missing Features

- [ ] Connect input ingredients and cuisine filter state from `/` to `/recipe` using query parameters.
- [ ] Connect the dynamic query parameters to a real server call/Gemini API to replace the mock Butter Chicken Masala data with dynamic results.
- [ ] Implement local database storage (such as SQLite or SecureStore) to persist bookmarked recipes.
- [ ] Complete the interface layout and logic for `chat.tsx`.
- [ ] Set up global application state stores using Zustand.
- [ ] Add loading indicators and skeleton structures on `/recipe` screen during data fetching.

---

# 16. Dependencies

| Package | Purpose | Used In |
| --- | --- | --- |
| `expo` | Universal Android/iOS base framework | Core App execution |
| `expo-router` | Native file-based navigation system | Navigation and route flow |
| `react` / `react-native` | UI Components library and native bindings | UI elements and screens |
| `zustand` | Lightweight client state management | Future global store implementations |
| `@tanstack/react-query` | Server state caching and fetching | Future API retrieval hooks |
| `axios` | HTTP client requests | Future network client execution |
| `react-native-safe-area-context` | Dynamic safe area spacing around notches | Header layout positioning |
| `react-native-reanimated` | Interactive animations and transitions | Nav layout animations |

---

# 17. Deployment

### Build Process
The project uses Expo EAS for builds:
1. Ensure EAS CLI is installed: `npm install -g eas-cli`
2. Connect to expo accounts: `eas login`
3. Configure platform targets: `eas build:configure`
4. Run building triggers:
   - For Android: `eas build --platform android`
   - For iOS: `eas build --platform ios`

### Hosting & Infrastructure
- Frontend builds can run via Expo Go sandbox or standalone native binary releases on Google Play Store and Apple App Store.
- Static web deployments are generated using `npx expo export --platform web`.

---

# 18. Development Workflow

- **Branch Strategy**: Standard git branch workflow (`main` as protected release branch, feature development on `feature/*` or bugfix on `bugfix/*`).
- **Code Optimization**: Every screen/component should use functional structures with strict TypeScript types as described in `AGENTS.md`. Keep file sizes under 300 lines of code.

---

# 19. Complete Project Roadmap

```mermaid
gantt
    title ChefMate Project Roadmap
    dateFormat  YYYY-MM-DD
    section UI Foundation
    Dark Theme & Base Components     :done,    2026-06-15, 2026-06-17
    Layout & Nav skeleton           :done,    2026-06-18, 2026-06-19
    section Data Persistence
    Zustand Local Store setup       :active,  2026-06-20, 3d
    SQLite / SecureStore Favorites  :active,  2026-06-23, 4d
    section API & AI integration
    Server / LLM API integration    :crit,    2026-06-27, 7d
    Chat Conversation UI            :         2026-07-04, 5d
```

---

# 20. Developer Handoff Notes

### Getting Started Checklist
1. Make sure Node.js is installed.
2. Clone the repository and execute `npm install`.
3. Launch development workspace with `npx expo start`.
4. Open the development workspace on an emulator or Expo Go on a mobile device.

### Rules of Engagement (from `AGENTS.md`)
- Always code in dark mode first styling.
- Use absolute imports from `src/`.
- Maintain strict typing rules on components.
- Do not add arbitrary dependencies unless necessary.

---

# 21. PROJECT MEMORY

```json
{
  "project": {
    "name": "ChefMate",
    "theme": "Dark Mode First",
    "palette": {
      "background": "#0B0D10",
      "surface": "#171A1F",
      "accent": "#FF8A3D",
      "text": "#FFFFFF",
      "secondaryText": "#A0A6B1"
    },
    "techStack": [
      "Expo SDK 56",
      "React Native",
      "TypeScript",
      "Expo Router",
      "Zustand",
      "TanStack Query"
    ],
    "structure": {
      "routes": ["/", "/recipe", "/chat"],
      "navigation": "Stack-based file routing, right slide animations"
    },
    "features": {
      "implemented": [
        "Ingredients input card",
        "Horizontal cuisine selection chips bar",
        "Recipe presentation view with instructions, ingredients & nutrition cards",
        "Recent recipe flat list on Home",
        "Interactive favorite icon toggle state"
      ],
      "upcoming": [
        "Dynamically connecting input variables to `/recipe` navigation",
        "Zustand client-side cache & bookmarks store",
        "Chat conversation panel UI and LLM integration",
        "Backend server connectivity via TanStack Query and Axios"
      ]
    }
  }
}
```
