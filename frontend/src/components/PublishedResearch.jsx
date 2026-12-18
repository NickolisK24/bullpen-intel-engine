import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { searchIdentity } from '../utils/searchIdentity'

function initialEvidence() {
  if (typeof document === 'undefined') return null
  const node = document.querySelector('#published-research-data')
  return node ? JSON.parse(node.textContent) : null
}

export default function PublishedResearch({initial}) {
  const {pathname,search} = useLocation()
  const entity = searchIdentity(pathname,search)
  const file = entity?.file
  const [data,setData] = useState(() => initial || initialEvidence())
  useEffect(() => {
    if (!file || data?.file === file) return
    const controller = new AbortController()
    fetch('/search-entry/' + file + '.json',{signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(value => { if (!controller.signal.aborted && value?.file === file) setData(value) })
      .catch(() => {})
    return () => controller.abort()
  }, [file,data?.file])
  if (!entity || data?.file !== file) return null
  return <section className="mx-auto max-w-6xl px-6 py-4" aria-label="Dated research">
    <h2 className="text-lg font-semibold">{entity.title.split(' | ')[0]}</h2>
    <p>{entity.description}</p>
    {data.groups.map(group => <details key={group.heading} className="mt-2">
      <summary className="cursor-pointer">{group.heading}</summary>
      <ul>{group.rows.map(row => <li key={row.href + row.label}>
        <a className="underline" href={row.href}>{row.label}</a>{row.note && ' — ' + row.note}
      </li>)}</ul>
    </details>)}
  </section>
}
