import { Link } from "react-router";

/** Beside a skill's row, the way to its lesson. A link of its own: the row is one link already, and can't hold another. */
export function LessonLink({ slug, skill }: { slug: string; skill: string }) {
  return (
    <Link to={`/lessons/${slug}`} className="a-row-lesson" aria-label={`Lesson: ${skill}`}>
      Lesson
    </Link>
  );
}
