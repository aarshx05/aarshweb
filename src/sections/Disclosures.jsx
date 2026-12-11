import Section from '../components/Section'
import Dots from '../components/Dots'
import { ArrowUpRight } from '../components/Icons'

/**
 * Vulnerabilities reported to open source projects. Every row is a link to the
 * public record (the project's GitHub Security Advisory, or the CVE record),
 * so a reader can check each one rather than take the count on trust.
 */
export default function Disclosures({ data }) {
  const items = Array.isArray(data?.items) ? data.items : []
  if (!items.length) return null

  return (
    <Section id="disclosures" tone="band" meta={`${items.length} Public Records`}>
      <h2 className="display reveal">
        <Dots text="Advisories & CVEs." />
      </h2>

      {(data.summary || data.intro) && (
        <p className="vulns-lede reveal">
          {data.summary && <strong>{data.summary}.</strong>} {data.intro}
        </p>
      )}

      <ul className="vulns">
        {items.map((v) => (
          <li key={v.id} className="reveal">
            <a className="vuln" href={v.link} target="_blank" rel="noopener noreferrer">
              <span className="vuln-id">
                <span className="mono">{v.id}</span>
                <span className="mono vuln-target">{v.target}</span>
              </span>
              <span className="vuln-title">{v.title}</span>
              <span className="vuln-meta">
                {v.severity && (
                  <span className={`mono sev${/high|critical/i.test(v.severity) ? ' is-high' : ''}`}>
                    {v.severity}
                    {v.cvss ? ` ${v.cvss}` : ''}
                  </span>
                )}
                <span className="mono vuln-date">{v.date}</span>
              </span>
              <ArrowUpRight className="vuln-go" width={18} height={18} />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}
