import SectionHead from "./SectionHead";
import PlatformMark from "./PlatformMark";
import PerspectiveSlider from "./PerspectiveSlider";
import { perspectives, writing } from "@/lib/data";

export default function Writing() {
  return (
    <section className="section" id="writing" aria-labelledby="writing-title">
      <div className="wrap">
        <SectionHead
          index="05"
          label="Dispatches"
          title={
            <span id="writing-title">
              Still <em>filing</em>, on Substack &amp; Medium
            </span>
          }
        />
        <div className="two">
          {writing.map((c) => (
            <a
              key={c.name}
              className="column-card"
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              data-reveal
              style={{ "--brand": c.brand } as React.CSSProperties}
            >
              <span className="plat">
                <PlatformMark name={c.name} />
                {c.name}
              </span>
              <h3>{c.handle}</h3>
              <p>{c.body}</p>
              <span className="go">
                Read the column <span aria-hidden="true">↗</span>
              </span>
            </a>
          ))}
        </div>
        {perspectives.length > 0 && <PerspectiveSlider pieces={perspectives} />}
      </div>
    </section>
  );
}
