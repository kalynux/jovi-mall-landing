import type { ResolvedAuthor } from "@/lib/blog/blog.types";
import { cn } from "@/lib/utils";

/**
 * Initials from a name, for authors with no avatar.
 *
 * Two words at most: "The Wi-Mall team" should read "TW", not "TWT".
 */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function Avatar({ author, size }: { author: ResolvedAuthor; size: "sm" | "lg" }) {
  const box = cn("cbj-avatar", size === "sm" ? "cbj-avatar--sm" : "cbj-avatar--lg");

  if (author.avatarUrl) {
    // Plain <img>: next.config carries no remote host for the CDN avatars.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={author.avatarUrl}
        alt=""
        data-initials={initials(author.name)}
        className={cn(box, "cbj-avatar--img")}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <span aria-hidden="true" className={cn(box, "cbj-avatar--initials")}>
      {initials(author.name)}
    </span>
  );
}

/**
 * The byline under an article headline, on the cover.
 *
 * The machine-readable half of "who wrote this" is the `author` node in the
 * article's BlogPosting markup, not a microformat class here — so this is
 * plain, correct HTML and nothing more.
 */
export function AuthorByline({ author }: { author: ResolvedAuthor }) {
  return (
    <div className="cbj-byline">
      <Avatar author={author} size="sm" />
      <div className="min-w-0">
        <p className="cbj-byline__name">{author.name}</p>
        <p className="cbj-byline__title">{author.title}</p>
      </div>
    </div>
  );
}

/**
 * The fuller block at the foot of an article: signed, the way an entry in a
 * register is. The name is written in pen over a rule, printed again beneath
 * it with the author's title, then the bio. The pen is an accent on real text.
 */
export default function AuthorCard({ author, label }: { author: ResolvedAuthor; label: string }) {
  return (
    <div className="cbj-author">
      <p className="cb-print cbj-author__label">{label}</p>
      <div className="cbj-author__row">
        <Avatar author={author} size="lg" />
        <div className="min-w-0">
          <p className="cb-pen cbj-author__sig">{author.name}</p>
          <p className="cbj-author__title">{author.title}</p>
        </div>
      </div>
      <p className="cbj-author__bio">{author.bio}</p>
    </div>
  );
}
