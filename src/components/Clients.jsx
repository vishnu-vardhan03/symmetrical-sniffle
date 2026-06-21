import '../styles/clients.css'

export default function Clients() {
  return (
    <>
      {/* FULL-BLEED TEAM BANNER */}
      <div className="cl-banner">
        <img src="/team.png" alt="4AT Team" />
        <div className="cl-scrim" />
        <div className="cl-top" />
        <div className="cl-bot" />

        <div className="cl-inner">
          <span className="cl-eyebrow">Our Clients</span>
          <h2>
            Helping <span className="cl-g">120+ clients</span>
            <br />
            worldwide.
          </h2>
          <p>
            Real people behind every engagement — finance and accounting firms trust 4AT as their extended team.
          </p>
        </div>
        <div className="cl-cap">4AT TEAM &mdash; HYDERABAD</div>
      </div>

      <section className="cl-section">
        <div className="cl-logos-h">Trusted by leading firms &amp; networks</div>
        <div className="cl-logos">
          <div className="cl-logo">
            <span>Global Tax Advisors</span>
          </div>
          <div className="cl-logo">
            <span>Pacific Audit Partners</span>
          </div>
          <div className="cl-logo">
            <span>Apex Wealth Group</span>
          </div>
          <div className="cl-logo">
            <span>Summit CPA Network</span>
          </div>
          <div className="cl-logo">
            <span>Beacon Finance Group</span>
          </div>
          <div className="cl-logo">
            <span>Atlas Tax Advisors</span>
          </div>
          <div className="cl-logo">
            <span>Pinnacle Audit Partners</span>
          </div>
          <div className="cl-logo">
            <span>Horizon Wealth Group</span>
          </div>
          <div className="cl-logo">
            <span>North CPA Network</span>
          </div>
          <div className="cl-logo">
            <span>Sterling Finance Group</span>
          </div>
        </div>
        <div className="cl-note">Client names are representative placeholders.</div>
        <div className="cl-foot">
          <a className="cl-cta" href="#">
            <span className="cl-t">Ready to build your team?</span>
            <span className="cl-a">&rarr;</span>
          </a>
        </div>
      </section>
    </>
  )
}
