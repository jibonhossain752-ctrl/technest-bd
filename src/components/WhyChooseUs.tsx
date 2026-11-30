interface Feature {
  icon: string
  title: string
  desc: string
}

/**
 * Homepage trust block. These four claims must stay true of this site: it
 * researches and publishes, it does not sell, ship or support orders. Do not
 * put delivery, warranty or support promises back here.
 */
const FEATURES: Feature[] = [
  {
    icon: '🔍',
    title: 'Researched Picks',
    desc: 'Every pick is checked against the manufacturer’s published specifications and the actual retailer listing.',
  },
  {
    icon: '🏷️',
    title: 'Honest Pricing',
    desc: 'We show the price we last saw on the listing — never a guess. When a price can’t be confirmed we say so, and you always confirm it on Amazon.',
  },
  {
    icon: '🧾',
    title: 'Clear Disclosures',
    desc: 'Affiliate links are labelled on every page, and articles state plainly when a product has not been hands-on tested.',
  },
  {
    icon: '🛒',
    title: 'You Buy From the Retailer',
    desc: 'We don’t sell or ship. The purchase, delivery, returns and warranty all run through Amazon’s own checkout and policies.',
  },
]

export default function WhyChooseUs() {
  return (
    <section className="why-us" id="why-us">
      <div className="container">
        <div className="section-head">
          <h2>Why Trust Us</h2>
          <p>How we research, what we disclose, and where your purchase happens</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <div className="feature" key={feature.title}>
              <span className="feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
