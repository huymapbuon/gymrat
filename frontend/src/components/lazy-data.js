import { useEffect, useState } from 'react'

/** A hook for a big file of data: undefined until `load` has fetched it, then the data, for everybody at once. */
export function lazyData(load) {
  let data
  return wanted => {
    const [, loaded] = useState(false)
    useEffect(() => {
      if (!wanted || data) return
      let here = true
      load().then(d => { data = d; if (here) loaded(true) }).catch(() => {})   // offline before it was ever fetched: no picture
      return () => { here = false }
    }, [wanted])
    return data
  }
}
