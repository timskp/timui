/** Class lists of the library's pages, where a component would add nothing but a wrapper. */
/** Content with the side column on wide screens. */
export const DETAIL_GRID = 'grid gap-12 lg:grid-cols-[1fr_340px]'
export const ARTICLE_GRID = 'grid gap-12 lg:grid-cols-[1fr_320px]'
/** Image prompt: photo beside the text, plus the side column on very wide screens. */
export const PHOTO_DETAIL_GRID = 'grid gap-8 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_340px] 2xl:grid-rows-[auto_1fr]'
export const PHOTO_DETAIL = 'h-auto w-auto max-w-full max-md:w-full md:max-h-[60dvh] lg:max-h-[calc(100dvh-7rem)] brightness-[0.95] contrast-[1.03]'
/** Text beside a small screenshot. */
export const COVER_SPLIT = 'md:grid-cols-[1fr_240px] md:items-start'
export const COVER_THUMB = 'aspect-[16/10] w-full object-cover brightness-[0.94] transition-all duration-300 group-hover:brightness-100'
/** Term and its text, side by side. */
export const TERM_ROW = 'grid gap-1 py-4 text-small sm:grid-cols-[11rem_1fr] sm:gap-6'
export const SAMPLE_GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3'
/** One half of the home's banner row. */
export const BANNER = 'group relative flex min-h-[240px] flex-col justify-end overflow-hidden px-gutter py-6 max-lg:w-[88%] max-lg:shrink-0 max-lg:snap-start lg:min-h-[320px] lg:py-10'
export const BANNER_LINK = 'inline-flex h-10 items-center gap-2 border border-fg/60 bg-bg/70 px-5 text-xs font-medium text-fg backdrop-blur-[2px] transition-colors hover:border-accent hover:bg-primary hover:text-primary-fg'
/** Cell a sponsor asked to highlight. */
export const SPONSORED_CELL = 'bg-primary-soft/20 shadow-[inset_0_0_0_1px_var(--color-sponsored-ring)]'
/** Phones: the logo sits beside the name. */
export const CARD_HEAD = 'max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:gap-x-3'
