import { Link } from "@/i18n/navigation";

/**
 * The visible half of the breadcrumb; `breadcrumbJsonLd()` emits the machine
 * half from the same trail, so the two cannot describe different paths.
 *
 * The last crumb is the current page and is not a link — it carries
 * `aria-current="page"` instead.
 *
 * `tone="cloth"` is the Carbon Book cover's running head (carbon-marketing.css):
 * printed small caps, light on the emerald cloth. The default is the look the
 * blog still uses.
 */
export default function Breadcrumbs({
  trail,
  label,
  tone = "default",
}: {
  trail: { name: string; path: string }[];
  label: string;
  tone?: "default" | "cloth";
}) {
  if (tone === "cloth") {
    return (
      <nav aria-label={label} className="mk-crumbs cb-rise">
        <ol>
          {trail.map((crumb, i) => (
            <li key={crumb.path}>
              {i === trail.length - 1 ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <Link href={crumb.path}>{crumb.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
        {trail.map((crumb, i) => {
          const isLast = i === trail.length - 1;

          return (
            <li key={crumb.path} className="flex items-center gap-1.5">
              {isLast ? (
                <span aria-current="page" className="text-[var(--text-secondary)]">
                  {crumb.name}
                </span>
              ) : (
                <>
                  <Link
                    href={crumb.path}
                    className="transition-colors hover:text-[var(--text-primary)]"
                  >
                    {crumb.name}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
