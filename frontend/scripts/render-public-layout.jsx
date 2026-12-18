import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { ApplicationLayout } from '../src/App'

export function render(pathname,initialEvidence) {
  return renderToString(<StaticRouter location={pathname}><ApplicationLayout initialEvidence={initialEvidence} /></StaticRouter>)
}
