import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '../styles/howwework.css'

export default function HowWeWork() {
  const containerRef = useRef(null)
  const lineFillRef = useRef(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const container = containerRef.current
    if (!container) return undefined

    const steps = container.querySelectorAll('.hww-step')
    const fill = lineFillRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const lightAll = () => {
      steps.forEach((s) => s.classList.add('hww-on'))
      if (fill) fill.style.width = '100%'
    }

    if (reduce) {
      gsap.set(steps, { opacity: 1, y: 0 })
      lightAll()
      return undefined
    }

    gsap.set(steps, { opacity: 0, y: 30 })

    const headTrigger = gsap.fromTo(
      '.hww-head',
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.hww-head',
          start: 'top 85%',
          once: true,
        },
      }
    )

    const stepsTrigger = ScrollTrigger.create({
      trigger: container,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        if (fill) {
          fill.style.transition = 'width 1.8s ease'
          requestAnimationFrame(() => {
            fill.style.width = '100%'
          })
        }

        steps.forEach((s, i) => {
          gsap.to(s, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay: i * 0.35,
            ease: 'power2.out',
          })
          setTimeout(() => {
            s.classList.add('hww-on')
          }, i * 450 + 250)
        })

        setTimeout(() => {
          steps[0].classList.add('hww-peek')
          setTimeout(() => {
            steps[0].classList.remove('hww-peek')
          }, 1600)
        }, 2200)
      },
    })

    return () => {
      headTrigger.scrollTrigger?.kill()
      headTrigger.kill()
      stepsTrigger.kill()
    }
  }, [])

  return (
    <section className="hww-section">
      <div className="hww-head">
        <span className="hww-eyebrow">How We Work</span>
        <h2>
          Becoming your <span className="hww-g">extended team</span>, step by step.
        </h2>
        <p>
          Getting started with 4AT is simple. We plug into how your firm already works — offshore or
          hybrid — and scale with you over time.
        </p>
      </div>

      <div className="hww-steps" ref={containerRef}>
        <div className="hww-line-track">
          <div className="hww-line-fill" ref={lineFillRef} />
        </div>

        {/* Step 1 */}
        <div className="hww-step hww-s1">
          <div className="hww-dot">
            &#9719;<span className="hww-snum">1</span>
          </div>
          <h3>Discover</h3>
          <p className="hww-what">
            We learn your firm's workload, gaps and goals — and where an extended team adds the most
            value.
          </p>
          <div className="hww-benefit">
            <b>You get:</b> a clear plan, no obligation.
          </div>
        </div>

        {/* Step 2 */}
        <div className="hww-step hww-s2">
          <div className="hww-dot">
            &#9670;<span className="hww-snum">2</span>
          </div>
          <h3>Match</h3>
          <p className="hww-what">
            We assemble the right offshore specialists and set up secure tools and workflows around
            your needs.
          </p>
          <div className="hww-benefit">
            <b>You get:</b> a team picked for your firm.
          </div>
        </div>

        {/* Step 3 */}
        <div className="hww-step hww-s3">
          <div className="hww-dot">
            &#11017;<span className="hww-snum">3</span>
          </div>
          <h3>Integrate</h3>
          <p className="hww-what">
            Your 4AT team plugs into your processes and works as your own — in your timezone when it
            matters.
          </p>
          <div className="hww-benefit">
            <b>You get:</b> full visibility and control.
          </div>
        </div>

        {/* Step 4 */}
        <div className="hww-step hww-s4">
          <div className="hww-dot">
            &#9650;<span className="hww-snum">4</span>
          </div>
          <h3>Scale</h3>
          <p className="hww-what">
            As your needs grow, we scale capacity and shift between offshore and hybrid with ease.
          </p>
          <div className="hww-benefit">
            <b>You get:</b> capacity that flexes with you.
          </div>
        </div>
      </div>

      <div className="hww-foot">
        <a className="hww-cta" href="#">
          <span className="hww-t">Talk to us about your firm</span>
          <span className="hww-a">&rarr;</span>
        </a>
        <p className="hww-note">
          Steps are a simplified overview — refine to match 4AT's real onboarding.
        </p>
      </div>
    </section>
  )
}
