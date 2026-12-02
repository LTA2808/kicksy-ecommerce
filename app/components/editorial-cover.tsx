type EditorialCoverProps = {
  slug: string;
  index: number;
  title: string;
  size?: "card" | "hero";
};

const coverThemes: Record<
  string,
  { tag: string; headline: string; accent: string }
> = {
  "inspect-pre-owned-sneakers": {
    tag: "INSPECTION GUIDE",
    headline: "CHECK EVERY ANGLE",
    accent: "surface-a",
  },
  "understanding-condition-grades": {
    tag: "CONDITION LABELS",
    headline: "GRADE WITH CLARITY",
    accent: "surface-b",
  },
  "choose-the-right-sneaker-size": {
    tag: "FIT & SIZING",
    headline: "MEASURE FIRST",
    accent: "surface-c",
  },
  "cleaning-and-caring-for-pre-owned-sneakers": {
    tag: "MATERIAL CARE",
    headline: "GENTLE ROUTINE",
    accent: "surface-d",
  },
  "why-re-commerce-matters-for-sneaker-culture": {
    tag: "CIRCULAR STYLE",
    headline: "NEXT CHAPTER",
    accent: "surface-e",
  },
};

function CoverMotif({ slug }: { slug: string }) {
  switch (slug) {
    case "inspect-pre-owned-sneakers":
      return (
        <svg
          aria-hidden="true"
          className="editorial-cover-svg"
          viewBox="0 0 320 200"
        >
          <circle cx="160" cy="100" r="68" fill="none" stroke="rgba(199,255,66,0.42)" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="42" fill="none" stroke="rgba(255,255,255,0.26)" strokeDasharray="4 4" strokeWidth="1" />
          <line x1="72" y1="100" x2="248" y2="100" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <line x1="160" y1="18" x2="160" y2="182" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <rect x="148" y="88" width="24" height="24" fill="none" stroke="#c7ff42" strokeWidth="1.5" />
        </svg>
      );
    case "understanding-condition-grades":
      return (
        <svg
          aria-hidden="true"
          className="editorial-cover-svg"
          viewBox="0 0 320 200"
        >
          <rect x="64" y="128" width="44" height="20" fill="rgba(255,255,255,0.16)" />
          <rect x="118" y="102" width="44" height="46" fill="rgba(255,255,255,0.26)" />
          <rect x="172" y="76" width="44" height="72" fill="rgba(199,255,66,0.38)" />
          <rect x="226" y="50" width="44" height="98" fill="none" stroke="#c7ff42" strokeWidth="1.5" />
          <line x1="56" y1="158" x2="278" y2="158" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        </svg>
      );
    case "choose-the-right-sneaker-size":
      return (
        <svg
          aria-hidden="true"
          className="editorial-cover-svg"
          viewBox="0 0 320 200"
        >
          <rect x="52" y="70" width="216" height="60" fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="1.5" />
          <line x1="88" y1="70" x2="88" y2="96" stroke="#c7ff42" strokeWidth="1.5" />
          <line x1="124" y1="70" x2="124" y2="88" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
          <line x1="160" y1="70" x2="160" y2="104" stroke="#c7ff42" strokeWidth="1.5" />
          <line x1="196" y1="70" x2="196" y2="88" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
          <line x1="232" y1="70" x2="232" y2="96" stroke="#c7ff42" strokeWidth="1.5" />
        </svg>
      );
    case "cleaning-and-caring-for-pre-owned-sneakers":
      return (
        <svg
          aria-hidden="true"
          className="editorial-cover-svg"
          viewBox="0 0 320 200"
        >
          <path d="M160 36 C192 84, 206 108, 206 130 A46 46 0 1 1 114 130 C114 108, 128 84, 160 36 Z" fill="none" stroke="rgba(199,255,66,0.5)" strokeWidth="1.5" />
          <circle cx="160" cy="128" r="22" fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="1" />
        </svg>
      );
    default:
      return (
        <svg
          aria-hidden="true"
          className="editorial-cover-svg"
          viewBox="0 0 320 200"
        >
          <circle cx="136" cy="100" r="56" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
          <circle cx="184" cy="100" r="56" fill="none" stroke="rgba(199,255,66,0.48)" strokeWidth="1.5" />
          <circle cx="160" cy="100" r="6" fill="#c7ff42" />
        </svg>
      );
  }
}

export default function EditorialCover({
  slug,
  index,
  title,
  size = "card",
}: EditorialCoverProps) {
  const theme = coverThemes[slug] ?? {
    tag: "FIELD NOTES",
    headline: "KICKSY JOURNAL",
    accent: "surface-a",
  };
  const issue = String(index + 1).padStart(2, "0");

  return (
    <div
      aria-label={`Editorial graphic cover for ${title}`}
      className={`editorial-cover editorial-cover-${size} editorial-cover-${theme.accent}`}
      role="img"
    >
      <CoverMotif slug={slug} />
      <div className="editorial-cover-top" aria-hidden="true">
        <span>KICKSY · {issue}</span>
        <span>{theme.tag}</span>
      </div>
      <strong className="editorial-cover-headline" aria-hidden="true">
        {theme.headline}
      </strong>
      <small className="editorial-cover-foot" aria-hidden="true">
        KICKSY JOURNAL · FIELD GUIDE
      </small>
    </div>
  );
}
