import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { POOL_TOPICS } from "../../data/pool";
import type { SectionType } from "../../data/schemas/question-schema";
import { accuracyLabel, accuracyTone, buildDomainStats } from "../../progress/stats";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { countLevels, DifficultyMix } from "./DifficultyBars";
import { Choice } from "./TestBuilder";

const DOMAINS: Record<SectionType, string[]> = {
  rw: ["Craft and Structure", "Information and Ideas", "Standard English Conventions", "Expression of Ideas"],
  math: ["Algebra", "Advanced Math", "Problem-Solving and Data Analysis", "Geometry and Trigonometry"],
};

const topicCount = (section: SectionType) => POOL_TOPICS.filter((t) => t.section === section).length;

export function TopicList({ runs }: { runs: CompletedRunRecord[] }) {
  const [section, setSection] = useState<SectionType>("rw");
  const stats = buildDomainStats(runs);

  return (
    <section id="topics" aria-labelledby="topics-heading" className="pr-block">
      <div className="pr-block-head">
        <h2 id="topics-heading" className="pr-h2">
          By topic
        </h2>
        <p className="pr-note">Untimed. Check each answer as you go.</p>
        <div className="pr-head-tool">
          <Choice
            label="Topics for"
            hideLabel
            variant="seg"
            value={section}
            onChange={setSection}
            options={[
              { value: "rw", label: `Reading and Writing · ${topicCount("rw")}`, name: "Reading and Writing" },
              { value: "math", label: `Math · ${topicCount("math")}`, name: "Math" },
            ]}
          />
        </div>
      </div>

      <div key={section} className="pr-domains pr-swap">
        {DOMAINS[section].map((domain) => {
          const topics = POOL_TOPICS.filter((topic) => topic.domain === domain);
          if (topics.length === 0) return null;
          const stat = stats.find((s) => s.domain === domain);
          return (
            <div key={domain} className="pr-domain" data-subject={section}>
              <div className="pr-domain-head">
                <h3 className="pr-domain-title">{domain}</h3>
                {stat ? (
                  <span className="a-chip" data-tone={accuracyTone(stat.accuracy)}>
                    {stat.accuracy}% in modules · {accuracyLabel(stat.accuracy)}
                  </span>
                ) : (
                  <span className="pr-domain-none">Not in a finished module yet</span>
                )}
              </div>
              <ul className="pr-topics">
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <Link to={`/practice/topic/${topic.slug}`} className="pr-topic" aria-label={`Practice ${topic.skill}`}>
                      <span className="pr-topic-name">{topic.skill}</span>
                      <span className="pr-topic-meta pr-num">
                        <span>{topic.questions.length} questions</span>
                        <DifficultyMix counts={countLevels(topic.questions)} />
                      </span>
                      <ArrowRight className="pr-topic-arrow" size={18} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
