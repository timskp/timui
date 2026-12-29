/** Surface and hover shared by every library card (tools, prompts). */
export const CARD_SURFACE =
  'frame group border border-border bg-card transition-colors hover:border-border-strong hover:bg-surface-hover'

/** A card a sponsor asked to highlight. */
export const SPONSORED_SURFACE =
  'frame group tick-card-accent border border-primary/50 bg-primary-soft/15 transition-colors hover:border-accent hover:bg-surface-hover'

/** The muted text that marks a paid placement. */
export const SPONSORED_MARK = 'font-mono text-2xs uppercase tracking-widest text-fg-muted'

/** The label for timskp's own items: solid, unlike the muted text that marks a paid placement. */
export const TIMSKP_BADGE_CLASS =
  'inline-flex shrink-0 items-center bg-primary px-2 py-0.5 font-mono text-2xs font-medium uppercase tracking-wider text-primary-fg'
