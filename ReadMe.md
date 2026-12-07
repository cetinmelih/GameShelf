# GameShelf — Game Catalog and Personal Playthrough Journal

**GameShelf** is a modern, client-side web application designed for discovering video games, organizing personal game shelves (`Playing`, `Completed`, `Backlog`, `Dropped`), logging playthrough durations, and sharing community reviews.

> **Course Information:** Kocaeli University — TBL303 Web Design Course Project
>
> **Developer:** Melih Cetin (`251307106`)
>
> **Live Demo:** <https://cetinmelih.github.io/GameShelf/>

## Key Features

* **Personal Game Shelf and Playthrough Journal:** Users can update shelf statuses, assign star ratings, write personal notes, and log dated playthrough sessions (`Playthrough History`) directly from the game details page or via the quick **Add to Shelf** overlay modal on the home and catalog pages.

* **Real-Time Live Search (`globalSearch.js`):** A persistent search bar in the top navigation delivers instant autocomplete suggestions filtered by game title, studio, and genre.

* **Steam-Style Interactive Hover Card:** Hovering over a game card in the showcase carousels (or focusing via keyboard `Tab`) triggers an interactive preview card displaying cover art, screenshots, release year, main story completion time, and active player metrics.

* **Dynamic Color Palette Extractor (`paletteExtractor.js`):** On the game details page (`details.html`), dominant colors are sampled directly from the selected game's cover art to dynamically adapt page accents to the title's visual atmosphere.

* **Seamless Bilingual Support (`TR / EN`):** Built-in `i18n.js` localization engine switches static text, form placeholders, and dynamic UI labels between Turkish and English without reloading the page.

* **GameShelf in Numbers (`stats.html`):** A 5-section interactive analytics dashboard rendered purely with native HTML5 `<canvas>` (no heavy third-party charting libraries) illustrating collection growth, genre distribution, and platform metrics.

* **Role-Based Access and Moderation Panel (`admin.html`):**
  * Hidden from standard user accounts; allows administrators to remove inappropriate or spoiler-heavy reviews.
  * Enables banning or unbanning community accounts with documented violation reasons.
  * Provides browser-based management for platform announcements and corporate page content.

## Demo and Test Accounts

Two pre-configured accounts are available for testing authentication and role-based UI controls (also accessible via one-click autofill buttons inside the **Sign In** modal):

| Role | Username | Email | Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Standard User** | `user` (`@user`) | `user@gameshelf.io` | `user` | Personal profile, game shelf management, journal history, ratings, and reviews |
| **Administrator** | `admin` (`@admin`) | `admin@gameshelf.io` | `admin` | All standard user permissions + **Admin Panel** (review moderation, account banning, announcements) |

## Project Structure

```text
GameShelf/
├── index.html                 # Home page (showcase carousels, live search, 3D community feed)
├── browse.html                # Game catalog, genre/platform filters, and quick shelf overlay
├── details.html               # Game details page, gallery, dynamic color palette, and reviews
├── profile.html               # User profile, game shelf tabs, and playthrough journal
├── stats.html                 # HTML5 Canvas-based "GameShelf in Numbers" analytics charts
├── admin.html                 # Administrator moderation, account banning, and content management
├── announcements.html         # Platform announcements and updates
├── about.html                 # About page
├── mission-vision.html        # Mission & Vision page
├── contact.html               # Contact form and interactive location map
├── css/
│   ├── gameshelf.css          # Main custom stylesheet (dark theme, responsive breakpoints)
│   └── gameshelf.min.css      # Minified production stylesheet
├── js/
│   ├── data/
│   │   └── gameshelf-seed.json # Initial game catalog and community seed data
│   ├── services/
│   │   └── gameShelfService.js # Client-side data, shelf, review, and moderation service
│   └── utils/
│       ├── authModal.js       # Sign In / Sign Up modal and session/ban enforcement
│       ├── journalModal.js    # In-page quick journal & review overlay module
│       ├── globalSearch.js    # Live search autocomplete engine
│       ├── paletteExtractor.js# Dominant color palette extractor from cover images
│       ├── dynamicLogo.js     # Custom vector logo and brand component
│       ├── i18n.js            # Turkish / English localization dictionary and engine
│       └── i18n.min.js        # Minified localization module
├── vendor/                    # Bootstrap 5.2.0 bundle files
└── assets/                    # Game covers, screenshots, trailer preview, and icons
```

## Installation and Local Setup

Built entirely with pure **HTML5, CSS3, and ES6 JavaScript**, the project requires no backend server or build step:

1. Clone the repository or extract the ZIP archive:

   ```bash
   git clone https://github.com/cetinmelih/GameShelf.git
   ```

2. Open the `GameShelf` folder in VS Code and launch it with the **Live Server** extension or any local static HTTP server (`npx serve .` or `python -m http.server`).

3. Navigate to `http://localhost:5500/index.html` in your browser.

## Technologies and References

* **Front-End Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Bootstrap v5.2.0
* **Graphics and Visualization:** HTML5 `<canvas>` API, HTML5 Canvas ImageData (Color Extraction)
* **Data Persistence:** Web Storage API (`localStorage`) and JSON Seed Architecture
* **Base Template:** Customized from Cyborg Gaming (TemplateMo #579)
* **Platform Inspirations:** Backloggd, Letterboxd, Steam