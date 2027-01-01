import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link to="/" className="block h-12 w-fit" aria-label="Rightly home">
              <img
                src="/rightly-wordmark.png"
                alt="Rightly — legal and mental health support"
                width={616}
                height={224}
                className="block h-12 w-auto object-contain"
              />
            </Link>
            <p className="mt-2 text-sm text-on-surface-variant">
              Legal advocacy and mental-health support in Bangladesh.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-10 gap-y-6 text-sm">
            <div>
              <p className="text-xs font-medium text-outline">Explore</p>
              <ul className="mt-2.5 space-y-1.5 text-on-surface-variant">
                <li>
                  <Link className="hover:text-ink" to="/directory">
                    Directory
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-ink" to="/verify">
                    Verification
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-ink" to="/emergency">
                    Emergency (offline)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-outline">Crisis lines</p>
              <ul className="mt-2.5 space-y-1.5 text-on-surface-variant">
                <li>
                  <a href="tel:999" className="hover:text-ink">
                    <strong className="font-semibold text-ink">999</strong> National Emergency
                  </a>
                </li>
                <li>
                  <a href="tel:109" className="hover:text-ink">
                    <strong className="font-semibold text-ink">109</strong> Women &amp; Children
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="mt-8 border-t border-hairline pt-5 text-xs text-outline">
          © 2026 Rightly Platform · Bangladesh
        </p>
      </div>
    </footer>
  )
}
