# Peças da biblioteca (timlib)

Importe de `@timskp/timui/components/library/<Nome>.astro`. Textos e dados chegam por props. CSS em `styles/library.css`.

| Peça | Para que serve |
|---|---|
| `AdArt` | The picture behind a listing ad, filling whatever box it is put in. |
| `AdBanner` | The rotating sponsor strip above the page. The turns are run by the layout's [data-ad-rotator] script. |
| `DetailSidebar` | Shared sidebar for any item that links out: sticky card (logo, name, buttons), sponsor ad right below, the "On this page" index, then the slot (specs, related items). |
| `IconSheet` | Sheet of SVG icons in the text color of the theme. |
| `LanguageMenu` | Header dropdown with the other languages; remembers the choice. |
| `LibraryCard` | Compact card with the same structure for every type, so mixed rows never stretch. |
| `ListingAd` | Ad card inside a listing: one piece in three shapes, matching the cards around it. tall sits in the picture gallery, medium beside the tool-like cards, compact beside the library cards and row beside the alternatives. The logo sits where the neighbours have theirs. |
| `ListingGrid` | The listing toolbar: search, filters, sort, type tabs and "load more". |
| `MobileNav` | Phones and tablets: a bottom bar with the main sections and search, and a "More" sheet with the rest. |
| `PartnerNote` | Discreet affiliate icon next to an outbound partner link, with a tooltip. |
| `PromptCard` | The only card for prompts, wherever they are listed. Image prompts are a vertical picture; UI prompts get an interface preview on top of the text. |
| `PromptCopyScript` | Copies a prompt ([data-copy-prompt]). |
| `PromptTabs` | Tabs of the prompt page; each panel is the slot named after its tab. |
| `ResourceCard` | The card of a tool, skill or other resource. |
| `SearchModal` | Search over the whole site, opened by any [data-open-search] or Ctrl K. |
| `SearchTrigger` | The header field that opens SearchModal. |
| `SectionBody` | Content of a text, list or steps section. Each page passes its own type scale. |
| `SectionHeading` | The one heading of a page section, with an optional "view all" link on the right. |
| `SideNav` | Fixed left navigation with the rotating ad card under it. |
| `SponsoredNotice` | The disclosure on the page of a sponsored item. |
| `TimlibLogo` | The timlib logo. |
| `TimskpBadge` | The label of timskp's own items. |
| `ToolLogo` | Framed logo, picture or initials of an item. |

`components/Tabs.astro` is the one row of tabs, used by the filters and the prompt tabs.

## Small pieces

| Component | What it is for |
|---|---|
| `DataTable` | Comparison table |
| `ColorSwatch`, `ColorStrip`, `TypeSample`, `TokenSample`, `SampleImage` | Samples of a design system |
| `BannerGlow` | Background of a banner without a picture |
| `CookiePrefsButton` | Reopens the cookie preferences |

Class lists of the pages (grids, banner, cover) are in `lib/library.ts`.
