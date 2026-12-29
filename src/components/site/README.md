# Site pieces

Components used by timskp.com (some also by timlib). Page sections are not here: they live in the site and are assembled from these.

Import: `@timskp/timui/components/site/<Name>.astro`. Texts and data come in as props.

## Components

| Component | What it is for |
|---|---|
| `SiteFooter`, `MenuDock`, `LanguageSwitcher` | Footer and menu |
| `BootScript`, `Preloader`, `Mascot`, `Tracking` | Before first paint, arrival, corner mascot, analytics |
| `CornerMaze`, `LogoLoop`, `WordTitle`, `ItemIcon`, `ItemRows`, `ProjectLogo`, `TimskpLogo` | Decoration and small parts |
| `PanelStack`, `Panel` | Panels stacked as the page scrolls |
| `ContentCells`, `SidePanel` | Tiles that open the side panel (`data-side-open`) |
| `PostCard`, `PostGrid`, `PhotoCard`, `SocialCard`, `ChannelCard`, `MediaFeature` | Cards |
| `ContactForm`, `NewsletterForm` | Forms |
| `FaqSection`, `Finder`, `FilterTabs`, `LetterIndex` | Questions, search and filters |
| `ArticleBody`, `TableOfContents` (variants `article`, `sidebar`), `ShareLinks` | Long text |

Badges, buttons, inputs and the card itself are the base timui components (`components/Badge`, `Button`, `Input`, `Card`).

## Behaviour (`scripts/`)

`shell.js` (menu, reveals, page change), `pixels.js` (section entrances), `forms.js` (every form; backend address comes from the panel). Page scripts start with `onPage()` from `page.js`.
