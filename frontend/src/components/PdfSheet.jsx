// Shows that the PDF is being made, then offers it. The share sheet only opens straight from a
// tap, so sharing waits for the button instead of starting by itself.
import { useEffect, useState } from 'react'
import { useUI } from '../store/useUI.js'
import { htmlToPdf } from '../lib/pdf.js'
import { shareFile } from '../lib/share-file.js'
import { tl } from '../lib/local-build.js'
import { Button } from './ui.jsx'

function PdfSheet({ html, name, close }) {
  const [pdf, setPdf] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let gone = false
    htmlToPdf(html).then(p => { if (!gone) setPdf(p) }, e => { console.error(e); if (!gone) setFailed(true) })
    return () => { gone = true }
  }, [html])
  const file = name.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf'
  return <>
    <h3>{failed ? tl('Could not make the PDF.') : pdf ? tl('Your PDF is ready') : tl('Making your PDF…')}</h3>
    <div className="muted small" role="status" style={{ marginBottom: 14 }}>{file}{pdf && ' · ' + tl('{0} pages', pdf.pages)}</div>
    {!failed && <Button variant="primary" icon="share" disabled={!pdf} onClick={() => shareFile(pdf.blob, file)}>{tl('Share or save')}</Button>}
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{tl('Close')}</Button>
  </>
}

export const pdfSheet = (html, name) => useUI.getState().openSheet(close => <PdfSheet html={html} name={name} close={close} />)
