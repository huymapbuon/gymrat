// A printout (lib/print-doc.js printShell) as a real PDF file, made in the browser. The iPhone's
// Home Screen apps have no print dialog, so window.print() did nothing there.
// Each A4 page is drawn as a picture: every Vietnamese accent comes out as on screen, without
// shipping a font. The price is that text in the PDF cannot be selected.
const PX_MM = 96 / 25.4
const PAGE = { w: Math.round(210 * PX_MM), h: Math.round(297 * PX_MM) }
const MARGIN = { x: Math.round(14 * PX_MM), top: Math.round(15 * PX_MM), bottom: Math.round(17 * PX_MM) }
const BODY = { w: PAGE.w - 2 * MARGIN.x, h: PAGE.h - MARGIN.top - MARGIN.bottom }
const SCALE = 2

/**
 * Where to cut a document `total` px tall into pages of at most `pageH`: [[top, bottom], …].
 * `blocks` ({ top, bottom }) stay whole when they fit on a page.
 */
export function pageCuts(blocks, total, pageH) {
  const whole = blocks.filter(b => b.bottom - b.top <= pageH)
  const pages = []
  let y = 0
  while (total - y > pageH) {
    let cut = y + pageH, hit
    while ((hit = whole.find(b => b.top > y && b.top < cut && b.bottom > cut))) cut = hit.top
    pages.push([y, cut])
    y = cut
  }
  pages.push([y, total])
  return pages
}

/** One JPEG per page as a PDF. `images`: [{ bytes: Uint8Array, width, height }]. */
export function pdfFromJpegs(images) {
  const enc = new TextEncoder()
  const parts = [], offsets = []
  let size = 0
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length }
  const obj = (n, head, stream) => {
    offsets[n] = size
    put(`${n} 0 obj\n${head}\n`)
    if (stream) { put('stream\n'); put(stream); put('\nendstream\n') }
    put('endobj\n')
  }
  put('%PDF-1.4\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
  obj(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`)
  const draw = enc.encode('q 595 0 0 842 0 0 cm /I Do Q')
  images.forEach((im, i) => {
    const n = 3 + i * 3
    obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>`)
    obj(n + 1, `<< /Type /XObject /Subtype /Image /Width ${im.width} /Height ${im.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>`, im.bytes)
    obj(n + 2, `<< /Length ${draw.length} >>`, draw)
  })
  const xref = size, count = offsets.length
  put(`xref\n0 ${count}\n0000000000 65535 f \n${offsets.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`)
  put(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(parts, { type: 'application/pdf' })
}

/** Renders a printShell page: { blob, pages }. */
export async function htmlToPdf(html) {
  const { default: html2canvas } = await import('html2canvas-pro')
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${BODY.w}px;height:${BODY.h}px;border:0`
  document.body.appendChild(frame)
  try {
    const doc = frame.contentDocument
    doc.open(); doc.write(html); doc.close()
    // The screen preview's sheet look, off: the margins are the page's.
    const css = doc.createElement('style')
    // Tabular figures, tracking and ::first-letter are measured but not drawn alike by html2canvas:
    // they came out as gaps.
    css.textContent = '*{font-variant-numeric:normal!important;letter-spacing:0!important}.part::first-letter{text-transform:none!important}body{background:#fff!important;padding:0!important}.doc{max-width:none!important;padding:0!important;box-shadow:none!important}'
    doc.head.appendChild(css)
    await Promise.all([...doc.images].map(img => img.decode().catch(() => {})))
    const box = el => { const r = el.getBoundingClientRect(); return { top: Math.floor(r.top), bottom: Math.ceil(r.bottom) } }
    const blocks = [...doc.querySelectorAll('.keep,tr,p,h1,h3,.note-line')].map(box)
    // A table's heading stays with its first row.
    for (const head of doc.querySelectorAll('thead')) {
      const row = head.parentElement.querySelector('tbody tr')
      if (row) blocks.push({ top: box(head).top, bottom: box(row).bottom })
    }
    const total = Math.ceil(doc.body.getBoundingClientRect().height)
    frame.style.height = total + 'px'
    const cuts = pageCuts(blocks, total, BODY.h)
    const images = []
    for (const [i, [top, bottom]] of cuts.entries()) {
      const part = await html2canvas(doc.body, {
        scale: SCALE, backgroundColor: '#ffffff', logging: false,
        width: BODY.w, height: bottom - top, y: top, windowWidth: BODY.w, windowHeight: total,
      })
      const page = document.createElement('canvas')
      page.width = PAGE.w * SCALE
      page.height = PAGE.h * SCALE
      const ctx = page.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, page.width, page.height)
      ctx.drawImage(part, MARGIN.x * SCALE, MARGIN.top * SCALE)
      ctx.fillStyle = '#6b7180'
      ctx.font = `${10 * SCALE}px sans-serif`
      ctx.textAlign = 'right'
      ctx.fillText(`${i + 1} / ${cuts.length}`, (PAGE.w - MARGIN.x) * SCALE, (PAGE.h - MARGIN.bottom / 2) * SCALE)
      const jpeg = await new Promise(resolve => page.toBlob(resolve, 'image/jpeg', 0.9))
      images.push({ bytes: new Uint8Array(await jpeg.arrayBuffer()), width: page.width, height: page.height })
      part.width = page.width = 0   // iOS keeps canvas memory until told otherwise
    }
    return { blob: pdfFromJpegs(images), pages: cuts.length }
  } finally {
    frame.remove()
  }
}
