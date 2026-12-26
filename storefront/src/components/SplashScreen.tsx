type SplashScreenProps = {
  phase: 'hold' | 'reveal' | 'done'
}

export function SplashScreen({ phase }: SplashScreenProps) {
  if (phase === 'done') return null

  return (
    <div
      className={`splash-screen ${phase === 'reveal' ? 'is-revealing' : ''}`}
      aria-hidden="true"
    >
      <div className="splash-center">
        <div className="splash-gupta-lockup" aria-label="GUPTA">
          {/* Leading G: draws in centered & scaled, then glides smoothly left into wordmark */}
          <div className="splash-gupta-g-wrap" style={{ '--char-i': 0 } as React.CSSProperties}>
            <div className="splash-char-wave">
              <svg
                className="splash-gupta-g"
                viewBox="0 0 52 58"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  className="splash-stroke splash-stroke-g"
                  pathLength={100}
                  d="M41 17C36 10 21 10 15 17C9 24 9 36 15 43C21 49 35 49 42 42V30H27"
                  stroke="#0f172a"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Flowing UPTA characters with continuous per-stroke draw & ribbon wave */}
          <span className="splash-gupta-rest-wrap">
            {/* U (x: 0..51 of 184) */}
            <span
              className="splash-char-slot splash-char-u"
              style={{ '--char-i': 1 } as React.CSSProperties}
            >
              <span className="splash-char-wave">
                <svg
                  className="splash-gupta-char"
                  viewBox="0 0 51 58"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    className="splash-stroke splash-stroke-u"
                    pathLength={100}
                    d="M12 12V35C12 44 19 48 27 48C35 48 42 44 42 35V12"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>

            {/* P (x: 51..98 of 184) */}
            <span
              className="splash-char-slot splash-char-p"
              style={{ '--char-i': 2 } as React.CSSProperties}
            >
              <span className="splash-char-wave">
                <svg
                  className="splash-gupta-char"
                  viewBox="51 0 47 58"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    className="splash-stroke splash-stroke-p"
                    pathLength={100}
                    d="M60 47V12H78C86 12 91 17 91 22.5C91 28 86 33 78 33H60"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>

            {/* T (x: 98..140 of 184) */}
            <span
              className="splash-char-slot splash-char-t"
              style={{ '--char-i': 3 } as React.CSSProperties}
            >
              <span className="splash-char-wave">
                <svg
                  className="splash-gupta-char"
                  viewBox="98 0 42 58"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    className="splash-stroke splash-stroke-t-top"
                    pathLength={100}
                    d="M104 12H136"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    className="splash-stroke splash-stroke-t-stem"
                    pathLength={100}
                    d="M120 12V47"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>

            {/* A (x: 140..184 of 184) */}
            <span
              className="splash-char-slot splash-char-a"
              style={{ '--char-i': 4 } as React.CSSProperties}
            >
              <span className="splash-char-wave">
                <svg
                  className="splash-gupta-char"
                  viewBox="140 0 44 58"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    className="splash-stroke splash-stroke-a-arch"
                    pathLength={100}
                    d="M144 47L160 12L176 47"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    className="splash-stroke splash-stroke-a-bar"
                    pathLength={100}
                    d="M150 36H170"
                    stroke="#0f172a"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </span>
        </div>
      </div>

      {phase === 'reveal' && <div className="splash-iris-ring" />}
    </div>
  )
}
