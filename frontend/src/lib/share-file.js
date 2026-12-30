// Hands a file to the person: the system share sheet where the browser can share files (a Home
// Screen app on the iPhone ignores plain downloads), a download everywhere else.
export async function shareFile(blob, name) {
  const file = new File([blob], name, { type: blob.type })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true }
    catch (e) { if (e?.name === 'AbortError') return false }   // dismissed; anything else downloads
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
  return true
}
