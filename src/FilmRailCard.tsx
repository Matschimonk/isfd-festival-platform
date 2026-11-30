import { useId, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

type FilmRailCardProps = {
  title: string;
  href: string;
  byline: string;
  tone: number;
  media: ReactNode;
  children?: ReactNode;
  credit?: string;
  luminousSynopsis?: string;
};

export function FilmRailCard({
  title,
  href,
  byline,
  tone,
  media,
  children,
  credit,
  luminousSynopsis,
}: FilmRailCardProps) {
  const id = useId();
  return (
    <li className={luminousSynopsis ? "cinema-rail-item luminous-card" : "cinema-rail-item"} data-tone={tone}>
      <a
        className="cinema-film-link"
        href={href}
        draggable={false}
        aria-labelledby={luminousSynopsis ? `${id}-title` : undefined}
        aria-describedby={luminousSynopsis ? `${id}-synopsis` : undefined}
      >
        <span className="film-rail-media">
          {media}
          {luminousSynopsis && (
            <span className="luminous-card-overlay">
              <strong aria-hidden="true">{title}</strong>
              <span id={`${id}-synopsis`}>{luminousSynopsis}</span>
            </span>
          )}
        </span>
        <span className="cinema-film-title">
          <strong id={luminousSynopsis ? `${id}-title` : undefined}>{title}</strong>
          <ArrowUpRight size={18} aria-hidden="true" />
        </span>
        <span className="cinema-film-byline">{byline}</span>
        {credit && <small className="cinema-credit">{credit}</small>}
      </a>
      {children}
    </li>
  );
}
