const documents = [
  {
    slug: 'baseballos-media-kit',
    name: 'Official media kit',
    description: 'A walk through team and reliever research, with a Yankees postseason workload example and links to the underlying game records.',
    details: '5 pages · 1.56 MB',
    downloadLabel: 'Download media kit',
  },
  {
    slug: 'baseballos-one-pager',
    name: 'Platform one-pager',
    description: 'A brief introduction to BaseballOS and the questions writers and creators can answer with its team boards and pitcher profiles.',
    details: '1 page · 627 kB',
    downloadLabel: 'Download one-pager',
  },
]

const linkStyle = 'text-amber underline underline-offset-4 hover:text-chalk100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber'

export default function MediaPress() {
  return (
    <div className="mx-auto max-w-5xl space-y-7 p-4 sm:p-6 lg:p-8">
      <header className="border-b border-dirt pb-6">
        <h1 className="font-display text-4xl tracking-wider text-chalk100 sm:text-5xl">Media &amp; Press</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-chalk200">
          BaseballOS is a free, independent platform for researching MLB bullpens and relievers.
          Follow a club’s workload into an individual outing, then use the dated game records to explain how its pitchers were used.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {documents.map(({ slug, name, description, details, downloadLabel }) => {
          const file = '/media/' + slug + '.pdf'
          return (
            <section key={slug} className="card flex flex-col p-5 sm:p-6">
              <div className="flex items-center gap-5">
                <img src={'/media/' + slug + '.webp'} width="88" height="114" alt=""
                  className="w-[72px] shrink-0 rounded-sm border border-dirt sm:w-[88px]" />
                <div>
                  <h2 className="font-display text-2xl tracking-wide text-chalk100">{name}</h2>
                  <p className="mt-1 font-mono text-xs text-chalk300">PDF · {details}</p>
                </div>
              </div>
              <p className="mb-5 mt-4 flex-1 text-sm leading-6 text-chalk300">{description}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-dirt pt-4">
                <a href={file} download className="inline-flex min-h-11 items-center rounded border border-amber/50 bg-amber/10 px-3 font-mono text-sm text-amber hover:bg-amber/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber">{downloadLabel}</a>
                <a href={file} aria-label={'Open ' + name + ' PDF'} className={linkStyle}>Open PDF</a>
              </div>
            </section>
          )
        })}
      </div>

      <section className="border-t border-dirt pt-5">
        <h2 className="font-display text-2xl tracking-wide text-chalk100">Media inquiries</h2>
        <p className="mt-2 text-sm leading-7 text-chalk300">
          For interviews, research questions, or collaborations, email{' '}
          <a className={linkStyle} href="mailto:baseballoshq@gmail.com">baseballoshq@gmail.com</a>.
        </p>
        <p className="mt-1 text-sm leading-7 text-chalk300">
          Follow @baseballoshq on <a className={linkStyle} href="https://x.com/baseballoshq">X</a>
          {' and '}<a className={linkStyle} href="https://instagram.com/baseballoshq">Instagram</a>.
        </p>
      </section>
    </div>
  )
}
