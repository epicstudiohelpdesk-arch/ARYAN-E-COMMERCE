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
        <div className="splash-gupta-lockup">
          {/* Leading G: starts large & centered, scales down & shifts left */}
          <svg
            className="splash-gupta-g"
            viewBox="0 0 52 58"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M41 17C36 10 21 10 15 17C9 24 9 36 15 43C21 49 35 49 42 42V30H27"
              stroke="#0f172a"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Expanding UPTA letters matching exact uniform stroke weight & rounded caps */}
          <span className="splash-gupta-rest-wrap">
            <svg
              className="splash-gupta-rest"
              viewBox="0 0 184 58"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* U */}
              <path
                d="M12 12V35C12 44 19 48 27 48C35 48 42 44 42 35V12"
                stroke="#0f172a"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* P */}
              <path
                d="M60 47V12H78C86 12 91 17 91 22.5C91 28 86 33 78 33H60"
                stroke="#0f172a"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* T */}
              <path
                d="M104 12H136M120 12V47"
                stroke="#0f172a"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* A */}
              <path
                d="M144 47L160 12L176 47M150 36H170"
                stroke="#0f172a"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>

      {/* Bottom Construction Skyline Transparent Illustration */}
      <div className="splash-skyline-wrap">
        <img
          src="/__uploads/splash-construction-skyline.png"
          alt=""
          className="splash-skyline-img"
        />
      </div>

      {phase === 'reveal' && <div className="splash-iris-ring" />}
    </div>
  )
}
