# Site pieces

Building blocks of the timskp.com pages. The home is the model: a page is data plus these pieces. No component, card, button or appearance CSS in the site; if a piece is missing, it is added here.

Import: `@timskp/timui/components/site/<Name>.astro`. Texts and data come in as props.

## Page frame

| Piece | What it is for | How to use |
|---|---|---|
| `InnerHero` | Head of every inner page, same layout and height | `trail`, `title`, `text`, `meta?`, `seed?` |
| `CornerMaze` | The house pattern (used by `InnerHero`) | `seed` |
| `FaqBlock` | Questions, right above the last call | `items[{question,answer}]`, `title` |
| `LastCall` | Closing call, the same everywhere | `line`, `href`, `label`, `id?` |
| `NewsletterBand` + `NewsletterForm` | Newsletter with photo | `photo`, `title`, `text`; form `url`, `button`, `messages`, `privacy` |
| `MenuDock`, `LanguageSwitcher` | Side bar menu | filled by the site |
| `BootScript`, `Preloader`, `Mascot` | Before first paint, arrival, corner mascot | used by the layout |

## Grid and cards

| Piece | What it is for |
|---|---|
| `styles/pages.css` | `.sec.ruled > .wrap`, `.quad` / `.trio` / `.duo` cells, `.padded`, `.band` |
| `ContentCells` | Tiles that open the side panel (`data-side-open`) |
| `SidePanel` | The one side panel; any element with `data-side-open="name"` opens it |
| `PostCard` | Article card with summary; `featured` puts the picture beside the text |
| `ProjectsBlock`, `ContentsBlock`, `LatestBlock` | The home's projects, "inside" tiles and latest articles |
| `PostGrid`, `PostsHead` | The home's article row and its heading |
| `IntroBlock`, `AudienceBento`, `FollowBlock`, `HeroStage`, `LogoLoop` | Blocks of the home, reused elsewhere |
| `MediaFeature` | Picture beside words, one action |
| `ChannelCard`, `ContactForm` | Contact |
| `Finder` | Search and category chips; items carry `data-find`, `data-tags` |
| `LetterIndex`, `RelatedLayout` | Glossary |
| `ArticleLayout`, `ArticleBody`, `TableOfContents`, `ShareLinks`, `PageToc` | Long text |
| `WordTitle`, `ItemIcon`, `TimskpLogo`, `FaqSection` | Small parts |

Badges, buttons, inputs and the card itself are the base timui components (`components/Badge`, `Button`, `Input`, `Card`).

## Behaviour (`scripts/`)

`shell.js` (menu, reveals, page change), `pixels.js` (section entrances), `forms.js` (every form; backend address comes from the panel), `flow.js` (home scroll scenes only). Page scripts start with `onPage()` from `page.js`.

## Also here

`ArticleSection`, `BlogList`, `ContactChannels`, `ContactSection`, `FilterTabs`, `GlossaryIndex`, `LegalSection`, `NewsletterBand`, `NotFound`, `PostsHead`, `ProjectDetail`, `RelatedPosts`, `SiteFooter`, `TermSection`, `Tracking`.
