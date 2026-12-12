import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useRunStarter } from "../components/app/useRunStarter";
import { ModulePicker } from "../components/home/ModulePicker";
import { POOL_TOPICS } from "../data/pool";

const SECTIONS = [
  { section: "rw", title: "Reading & Writing" },
  { section: "math", title: "Math" },
] as const;

function TopicList() {
  return (
    <section aria-labelledby="topics-heading" className="rs-topics">
      <div className="rs-section-head">
        <h2 id="topics-heading" className="rs-h2">Practice by Topic</h2>
        <p className="rs-section-note">Easy to hard, no timer. Check each answer as you go.</p>
      </div>
      {SECTIONS.map(({ section, title }) => (
        <div key={section} className="rs-topic-group">
          <h3 className="a-h2 a-with-dot">
            <span className="a-dot" data-subject={section} />
            {title}
          </h3>
          {POOL_TOPICS.filter((topic) => topic.section === section).map((topic) => (
            <div key={topic.slug} className="rs-intro">
              <div>
                <h4 className="rs-intro-title">{topic.skill}</h4>
                <p className="rs-intro-meta">
                  {topic.questions.length} questions · {topic.domain}
                </p>
              </div>
              <Link
                to={`/practice/topic/${topic.slug}`}
                className="rs-btn rs-btn-ghost"
                aria-label={`Practice ${topic.skill}`}
              >
                <span>Practice</span>
                <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

export function PracticePage() {
  const { runs, start, resumeBanner, dialogs } = useRunStarter();

  return (
    <>
      {resumeBanner}
      <div className="a-page">
        <ModulePicker onStartModule={start} runs={runs} />
        <TopicList />
      </div>
      {dialogs}
    </>
  );
}
