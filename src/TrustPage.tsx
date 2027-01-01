import benchmark from "./provider-checks.json";
import { checks } from "./quality";
import { readDarkTheme } from "./theme";
export function Quality() {
  const groups = checks(),
    all = Object.values(groups).flat();
  return (
    <div className={readDarkTheme() ? "app dark" : "app"}>
      <main className="proofWrap">
        <div className="row">
          <a href="#/">← BriefReady</a>
          <a href="#/app">Open workspace →</a>
        </div>
        <h1>What we check</h1>
        <p>
          These examples run again in your browser each time you open this page.
          Expand a result to see the cases, including any failures.
        </p>
        <section className="proofBox">
          <small>BROWSER RULES</small>
          <h2>
            {all.filter((x) => x.pass).length} / {all.length} checks passed
          </h2>
          <p>
            These are synthetic regression checks. They cover selected labels,
            exclusions and exact evidence matches. They do not establish
            accuracy on unseen requests or measure cloud models.
          </p>
          {Object.entries(groups).map(([name, rows]) => (
            <details key={name} className="proofBox">
              <summary>
                {name} · {rows.filter((x) => x.pass).length}/{rows.length}
              </summary>
              {rows.map((x) => (
                <p className="row" key={x.name}>
                  <span>{x.name}</span>
                  <b>{x.pass ? "Pass" : "Failed"}</b>
                </p>
              ))}
            </details>
          ))}
        </section>
        <section className="proofBox">
          <small>RECORDED PROVIDER CHECKS · {benchmark.ran.slice(0, 10)}</small>
          <h2>One run per request and engine</h2>
          <p>
            Three fictional requests cover booking exclusions, revised artwork
            dates and video constraints. Each result includes the server’s
            evidence and review rules. Times measure the analysis endpoint on a
            development machine, excluding the optional reader comparison.
          </p>
          {benchmark.checks.map((x) => (
            <div key={x.category + x.provider} className="row wrap">
              <span>
                {x.category} · {x.model || x.provider}
              </span>
              <small>
                {x.seconds}s ·{" "}
                {x.http === 200
                  ? x.verified + "/" + x.total + " quotes matched"
                  : "HTTP " + x.http}{" "}
                {x.issues?.length
                  ? " · Check " + x.issues.join(", ")
                  : x.http === 200
                    ? " · Selected labels passed"
                    : ""}
                {x.warnings ? " · " + x.warnings + " warning(s)" : ""}
              </small>
            </div>
          ))}
          <p>
            Exact matches check text offsets. Selected labels check for expected
            words in each category and a prohibited task. These examples have
            been used during development.
          </p>
        </section>
        <h2>How analysis works</h2>
        <p>
          Automatic mode tries Gemini, Groq, then the server’s BGE model and
          browser rules. The review names the engine used. A matching quote can
          still be misunderstood. Check the speaker, dates, quantities and
          exclusions before sharing.
        </p>
        <h2>What stays private</h2>
        <p>
          Browser rules run on this device. Automatic mode sends masked text to
          the selected provider through our server. Check names and sensitive
          details yourself. Media requires separate consent. Shared links
          contain a snapshot for seven days. Anyone with the link can read and
          reply.
        </p>
        <p>
          Readiness weighs open decisions by their effect on scope. Even a high
          score needs client confirmation.
        </p>
      </main>
    </div>
  );
}
