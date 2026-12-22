// pagination, measured against Core's Pagination and, where Core gives no value, CDS Pagination
// (fixtures/cds-baseline.json):
// the same ten pages from the first with no siblings, so the list is CDS's
// 1, 2, 3, …, 10 while the current page is any of the first three.
import { useState, type MouseEvent } from "react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationOverflow,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Hook } from "../Hook"

const total = 10

export default function PaginationSection() {
  const [page, setPage] = useState(1)
  const [overflowPage, setOverflowPage] = useState(1)
  const [rows, setRows] = useState(10)
  const [menuPage, setMenuPage] = useState(1)
  const go = (to: number) => (event: MouseEvent) => {
    event.preventDefault()
    setPage(to)
  }
  const link = (n: number) => (
    <PaginationItem>
      <PaginationLink href={`?page=${n}`} aria-label={`หน้า ${n} / Page ${n}`} isActive={page === n} onClick={go(n)}>
        {n}
      </PaginationLink>
    </PaginationItem>
  )
  return (
    <>
    <div className="w-full max-w-80">
      <Hook name="pagination">
        <Pagination aria-label="เลือกหน้า / Pages">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={`?page=${page - 1}`}
                text="หน้าก่อนหน้า / Previous page"
                disabled={page === 1}
                onClick={go(page - 1)}
              />
            </PaginationItem>
            {link(1)}
            {link(2)}
            {link(3)}
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            {link(total)}
            <PaginationItem>
              <PaginationNext
                href={`?page=${page + 1}`}
                text="หน้าถัดไป / Next page"
                disabled={page === total}
                onClick={go(page + 1)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Hook>
      {/* Core's Selected and Disabled page, and a page number given a size, which keeps the Button. */}
      <Hook name="pagination-disabled">
        <Pagination aria-label="หน้าที่ปิดใช้งาน / Disabled pages">
          <PaginationContent>
            <PaginationItem>
              <PaginationLink aria-label="หน้า 1 / Page 1" isActive disabled>1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=2" aria-label="หน้า 2 / Page 2" size="icon-sm">2</PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Hook>
    </div>
    <div className="w-full max-w-5xl">
      {/* Core's Overflow type: 2,000 rows, so a reader jumps with the page Select. */}
      <Hook name="pagination-overflow">
        <PaginationOverflow
          aria-label="แบ่งหน้าแบบเต็ม / Overflow pages"
          page={overflowPage}
          pageCount={Math.ceil(2000 / rows)}
          onPageChange={setOverflowPage}
          rowsPerPage={rows}
          rowsPerPageOptions={[10, 25, 50]}
          onRowsPerPageChange={(next) => {
            setRows(next)
            setOverflowPage(1)
          }}
          totalItems={2000}
        />
      </Hook>
      {/* Core's Ellipsis as a control: it opens a Menu of the hidden pages. */}
      <Hook name="pagination-menu">
        <Pagination aria-label="เมนูหน้า / Page menu">
          <PaginationContent>
            {[1, 2, 3].map((n) => (
              <PaginationItem key={n}>
                <PaginationLink href={`?page=${n}`} aria-label={`หน้า ${n} / Page ${n}`} isActive={menuPage === n} onClick={(event) => { event.preventDefault(); setMenuPage(n) }}>
                  {n}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationEllipsis
                label="หน้าที่ซ่อน / Hidden pages"
                pages={[4, 5, 6, 7, 8, 9]}
                pageLabel={(n) => `หน้า ${n} / Page ${n}`}
                onPageSelect={setMenuPage}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="?page=10" aria-label="หน้า 10 / Page 10" isActive={menuPage === 10} onClick={(event) => { event.preventDefault(); setMenuPage(10) }}>
                10
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <output data-testid="pagination-menu-page">{menuPage}</output>
      </Hook>
    </div>
    </>
  )
}
