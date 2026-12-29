// The one default order of every listing, the library and the related items:
// paid placements, then timskp's own, then the newest additions. Same day: by name, so it never shuffles.
export interface Orderable {
  title: string
  /** YYYY-MM-DD */
  added?: string
  sponsored?: boolean
  sponsoredPriority?: number
  byTimskp?: boolean
}

export function paidFirst(a: Orderable, b: Orderable): number {
  return Number(b.sponsored ?? false) - Number(a.sponsored ?? false) || (b.sponsoredPriority ?? 0) - (a.sponsoredPriority ?? 0)
}

export function defaultOrder(a: Orderable, b: Orderable): number {
  return (
    paidFirst(a, b) ||
    Number(b.byTimskp ?? false) - Number(a.byTimskp ?? false) ||
    (b.added ?? '').localeCompare(a.added ?? '') ||
    a.title.localeCompare(b.title)
  )
}

/** The date of a content entry in the shape `added` expects. */
export const day = (date?: Date): string => date?.toISOString().slice(0, 10) ?? ''
