import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { ApplicationLayout } from '../src/App'

export function render(pathname) {
  return renderToString(<StaticRouter location={pathname}><ApplicationLayout /></StaticRouter>)
}
