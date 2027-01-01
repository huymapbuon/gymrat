// One shelf of medals: how many of them are won, the won ones, and the rest behind a button.
import { useState } from 'react'
import { tl } from '../lib/local-build.js'
import { Button } from './ui.jsx'

export default function MedalSection({ title, got, locked, children }) {
  const [all, setAll] = useState(false)
  return <>
    <h3 className="medal-h shelf"><span>{title}</span><span className="muted">{got.length}/{got.length + locked.length}</span></h3>
    {children}
    {(got.length > 0 || all) && <div className="medal-grid">{got}{all && locked}</div>}
    {locked.length > 0 && <Button variant="ghost" className="shelf-more" aria-expanded={all} trailingIcon={all ? 'chevronUp' : 'chevronDown'} onClick={() => setAll(!all)}>
      {all ? tl('Hide the ones not won yet') : tl('{0} not won yet', locked.length)}</Button>}
  </>
}
