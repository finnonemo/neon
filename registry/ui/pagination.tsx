import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// Core's Pagination (core/components/pagination.md), Type=Numbered and Type=Overflow at Medium: a bar at least
// 56px tall on Layer/layer-01 under a Border/border-subtle top line, padded 16 at its sides, with
// Previous and Next 16px from the pages (both close up in a bar narrower than its pages). A page is a 36px box with 8px corners inside a 48px
// target, its number Text/text-primary: Hover fills it Layer/layer-hover-01 and Pressed
// Layer/layer-active-01. The current page keeps that ink on Button/button-secondary,
// with its Hover and Active fills, marked aria-current="page". Disabled takes Text/text-disabled with no
// opacity. Keyboard focus is Core's 2px Focus/focus ring round the box, inside the target.
// Core's Previous and Next are its Icon button (Tertiary, 48px), which the registry has no item
// for: they stay the Button's 40px ghost icon size, with a 48px target, since five pages with
// 48px arrows don't fit a phone. The Overflow type has the room and takes Core's 48. Core's page number is Callout, Strong when
// selected, which no type role holds: it stays Headline. Core's Small size has no prop.
//
// Core's Overflow type is PaginationOverflow, below: Rows per page, the Range, the Page select and
// Previous and Next, Dividers between the groups. Core has no first or last page control, so
// none is built; the Overflow type's page Select is how a reader jumps. In Numbered, Core's
// Ellipsis opens a Menu of the hidden pages: give PaginationEllipsis those pages in `pages`
// and it is that control, otherwise it stays Core's ellipsis glyph.
//
// Changing the page scrolls back to the top of the list: the item does not own the list, so the
// caller's onPageChange (or the link's click) resets the list's scroll position, as a page of
// results opens at its first row.
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex min-h-14 w-full items-center justify-center border-t border-border bg-card px-[clamp(0.5rem,calc(50%_-_8.5rem),1rem)]", className)}
      {...props}
    />
  )
}

// The list fills the bar, so its items take their full width when it has room and close up
// together when it has not, the pages kept in the middle.
function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex min-w-0 flex-1 items-center justify-center", className)} {...props} />
}

// Core's 48px target round each control. Previous and Next hold their 16px from the pages inside
// their own item, 56px across. Core's five pages with Previous and Next are wider than a 375px
// screen, so in a bar too narrow for them every item closes up evenly, the pages to their 36px
// boxes and Previous and Next to their buttons, and the bar's 16px sides narrow to 8 once it is
// under 304px wide: five pages with Previous and Next fit a 288px bar, a 320px phone's width.
const sideItem =
  "has-[>[data-pagination=previous]]:basis-14 has-[>[data-pagination=previous]]:justify-start has-[>[data-pagination=next]]:basis-14 has-[>[data-pagination=next]]:justify-end"

// A page's box, shared by a page link and the Ellipsis control: a 36px box in a 48px target.
const pageBox =
  "relative inline-flex min-h-9 min-w-9 items-center justify-center rounded-md text-headline whitespace-nowrap text-foreground outline-2 outline-offset-0 outline-transparent transition-colors after:absolute after:-inset-1.5 hover:bg-layer-hover focus-visible:outline-ring active:bg-layer-active"

function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" className={cn("flex min-h-12 min-w-fit shrink basis-12 items-center justify-center", sideItem, className)} {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
  /**
   * Drops the href and onClick and marks the link aria-disabled, as Previous
   * is on the first page. pointer-events: none stops only the
   * mouse; a screen reader still sends a click, so onClick must go too.
   */
  disabled?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

// A page number is Core's page item. Core's page has one box, so a page number given a size
// keeps the ghost Button in that size, as any other content (Previous, Next) is, in the icon
// size by default. A disabled link is not :disabled, so it takes the ghost Button's disabled
// look by aria-disabled: no fill at an icon size, as Core's Icon button, Tertiary. The fill is
// named there, so a link that turns disabled while it holds keyboard focus drops the Focus fill.
function PaginationLink({ className, isActive, disabled, size, href, onClick, children, ...props }: PaginationLinkProps) {
  const isPage = size === undefined && (typeof children === "string" || typeof children === "number")
  const link = (
    <a
      aria-current={isActive ? "page" : undefined}
      aria-disabled={disabled || undefined}
      role={disabled ? "link" : undefined}
      href={disabled ? undefined : href}
      onClick={disabled ? undefined : onClick}
      data-slot="pagination-link"
      data-active={isActive}
      {...(isPage && {
        className: cn(
          pageBox,
          "aria-[current=page]:bg-button-secondary aria-[current=page]:hover:bg-button-secondary-hover aria-[current=page]:active:bg-button-secondary-active",
          "aria-disabled:pointer-events-none aria-disabled:bg-transparent aria-disabled:text-disabled-foreground aria-disabled:aria-[current=page]:bg-layer-active aria-disabled:aria-[current=page]:text-disabled-foreground",
          className
        ),
      })}
      {...props}
    >
      {children}
    </a>
  )
  if (isPage) return link
  const buttonSize = size ?? "icon"
  return (
    <Button
      asChild
      variant="ghost"
      size={buttonSize}
      className={cn(
        "aria-disabled:pointer-events-none",
        buttonSize === "icon" || buttonSize === "icon-sm"
          ? "aria-disabled:bg-transparent aria-disabled:text-icon-disabled"
          : "aria-disabled:bg-button-disabled aria-disabled:text-button-disabled-foreground",
        className
      )}
    >
      {link}
    </Button>
  )
}

// Previous and Next are 40px icon buttons with a 20px icon, a 48px target and no visible text, 16px from
// the pages by their item; text is their accessible name.
function PaginationPrevious({
  className,
  text = "Previous page",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink data-pagination="previous" className={cn("size-10 after:absolute after:-inset-1", className)} {...props}>
      <ChevronLeftIcon />
      <span className="sr-only">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next page",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink data-pagination="next" className={cn("size-10 after:absolute after:-inset-1", className)} {...props}>
      <ChevronRightIcon />
      <span className="sr-only">{text}</span>
    </PaginationLink>
  )
}

// Core's Ellipsis item is its ellipsis glyph in Text/text-primary. On its own it is hidden from
// screen readers. Given `pages`, the pages the list hides, it is Core's control: a button that
// opens a Menu of them (Core: "the Slot's `…` item opens a Menu with the hidden pages"), each page
// an item that calls onPageSelect. The button has the page box and states, its glyph Core's
// ellipsis, and `label` is its accessible name.
type PaginationEllipsisProps = React.ComponentProps<"span"> & {
  pages?: number[]
  onPageSelect?: (page: number) => void
  label?: string
  pageLabel?: (page: number) => string
}

function PaginationEllipsis({ className, children = <EllipsisIcon aria-hidden="true" className="mx-auto size-5" />, pages, onPageSelect, label = "More pages", pageLabel = String, ...props }: PaginationEllipsisProps) {
  if (!pages) {
    return (
      <span
        aria-hidden
        data-slot="pagination-ellipsis"
        className={cn("block min-w-9 text-center text-headline whitespace-nowrap text-foreground", className)}
        {...props}
      >
        {children}
      </span>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={label}
          data-slot="pagination-ellipsis"
          className={cn(pageBox, "data-[state=open]:bg-layer-active", className)}
        >
          {children}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
        {pages.map((page) => (
          <DropdownMenuItem key={page} data-slot="pagination-ellipsis-page" onSelect={() => onPageSelect?.(page)}>
            {pageLabel(page)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type PaginationOverflowProps = Omit<React.ComponentProps<"nav">, "onChange"> & {
  /** The current page, from 1. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Rows per page: the group shows when `rowsPerPageOptions` and `onRowsPerPageChange` are given. */
  rowsPerPage?: number
  rowsPerPageOptions?: number[]
  onRowsPerPageChange?: (rows: number) => void
  /** With rowsPerPage, the Range reads `1–10 of 100 items`; `range` replaces it. */
  totalItems?: number
  range?: React.ReactNode
  /** Core's BOOLEAN Dividers, on. */
  dividers?: boolean
  rowsLabel?: string
  pageSelectLabel?: string
  totalPagesLabel?: (pageCount: number) => string
  rangeLabel?: (from: number, to: number, total: number) => string
  previousText?: string
  nextText?: string
}

// Core's Overflow type: a bar that fills its container, its groups spaced between and wrapping
// when it is narrow. Rows per page is Text/text-primary beside a Select; the Range is
// Text/text-secondary; the Page is a Select of the page number and `of N pages`; Nav is Previous
// and Next as Core's Tertiary Icon buttons at Medium, Disabled at the ends and named by their text. Divider instances in
// Border/border-subtle sit between the groups (Dividers). Core says to leave out the Rows per
// page group when there is no choice of rows: leave out its props. Core's Select has no size here
// but the registry's one, 56px, as the bar's own height. The dividers follow Core's Dividers
// boolean alone: where the groups wrap, a divider can start a row, and Core does not say what
// then (a question for Core).
function PaginationOverflow({
  className,
  page,
  pageCount,
  onPageChange,
  rowsPerPage,
  rowsPerPageOptions,
  onRowsPerPageChange,
  totalItems,
  range,
  dividers = true,
  rowsLabel = "Rows per page:",
  pageSelectLabel = "Page",
  totalPagesLabel = (count) => `of ${count} pages`,
  rangeLabel = (from, to, total) => `${from}\u2013${to} of ${total} items`,
  previousText = "Previous",
  nextText = "Next",
  ...props
}: PaginationOverflowProps) {
  const showRows = Boolean(rowsPerPage && rowsPerPageOptions && onRowsPerPageChange)
  const rangeText =
    range ??
    (rowsPerPage && totalItems !== undefined
      ? rangeLabel(totalItems === 0 ? 0 : (page - 1) * rowsPerPage + 1, Math.min(page * rowsPerPage, totalItems), totalItems)
      : undefined)
  const divider = () => dividers && <Separator orientation="vertical" className="h-6 self-center" />
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      data-type="overflow"
      className={cn("mx-auto flex min-h-14 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border bg-card px-4 text-body text-foreground", className)}
      {...props}
    >
      {showRows && (
        <>
          <div data-slot="pagination-rows" className="flex items-center gap-2">
            <span className="whitespace-nowrap">{rowsLabel}</span>
            <Select value={String(rowsPerPage)} onValueChange={(value) => onRowsPerPageChange!(Number(value))}>
              <SelectTrigger aria-label={rowsLabel} className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rowsPerPageOptions!.map((rows) => (
                  <SelectItem key={rows} value={String(rows)}>
                    {rows}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {divider()}
        </>
      )}
      {rangeText !== undefined && (
        <>
          <span data-slot="pagination-range" className="min-w-fit flex-1 text-muted-foreground">
            {rangeText}
          </span>
          {divider()}
        </>
      )}
      <div data-slot="pagination-page" className="flex items-center gap-2">
        <Select value={String(page)} onValueChange={(value) => onPageChange(Number(value))}>
          <SelectTrigger aria-label={pageSelectLabel} className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <SelectItem key={number} value={String(number)}>
                {number}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="whitespace-nowrap">{totalPagesLabel(pageCount)}</span>
      </div>
      {divider()}
      <div data-slot="pagination-nav" className="flex items-center">
        <Button variant="ghost" size="icon" className="size-12" aria-label={previousText} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="ghost" size="icon" className="size-12" aria-label={nextText} disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationOverflow,
  PaginationPrevious,
}
