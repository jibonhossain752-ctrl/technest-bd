import Link from 'next/link'

export interface AuthorBioProps {
  name: string
  credibility?: string
  href?: string
}

const DEFAULT_HREF = '/about'

/**
 * Author bylines. Descriptions must stay factual about the work actually done
 * here: research from manufacturer pages, retailer listings and documented
 * independent reporting. Do not reintroduce "tests", "tries it for two weeks"
 * or similar hands-on claims — the site does not test products.
 */
const STATIC_PROFILES: Record<string, Omit<AuthorBioProps, 'name'>> = {
  'Sam Carter': {
    credibility:
      'Researches and writes GadgetErea’s audio, PC-peripheral and phone-accessory guides, working from manufacturer specifications and retailer listings.',
  },
  'Alex Morgan': {
    credibility:
      'Writes GadgetErea’s home-office and creator-tool guides, comparing published specifications, compatibility notes and documented buyer reports.',
  },
  'Casey Nguyen': {
    credibility:
      'Covers everyday carry, smart home and travel gadgets for GadgetErea — focused on published specs and what buyers report in reviews.',
  },
  'Jordan Lee': {
    credibility:
      'Writes about phones, foldables and gaming hardware for GadgetErea, drawing on manufacturer documentation and independent reporting.',
  },
  'Riley Thompson': {
    credibility:
      'Tracks product pricing and deal changes for GadgetErea, noting that prices and availability are set by the merchant and can change at any time.',
  },
}

export default function AuthorBio({ name, credibility, href = DEFAULT_HREF }: AuthorBioProps) {
  const profile = STATIC_PROFILES[name]
  const statement = credibility || profile?.credibility || 'Contributor at GadgetErea.'
  return (
    <aside className="author-bio" aria-label={`About ${name}`}>
      <div className="author-bio-avatar" aria-hidden="true">
        {name.charAt(0)}
      </div>
      <div className="author-bio-body">
        <p className="author-bio-name">
          <span>Written by </span>
          <strong>{name}</strong>
        </p>
        <p className="author-bio-credibility">{statement}</p>
        <p className="author-bio-link">
          <Link href={href}>More about the GadgetErea team →</Link>
        </p>
      </div>
    </aside>
  )
}
