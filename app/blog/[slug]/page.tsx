import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialPage from "../../components/editorial-page";
import { blogPosts } from "../../data/blog-posts";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);

  return post
    ? {
        title: `${post.title} — KICKSY Field Notes`,
        description: post.excerpt,
        openGraph: {
          title: `${post.title} — KICKSY Field Notes`,
          description: post.excerpt,
          type: "article",
        },
      }
    : {
        title: "Article not found — KICKSY",
        description: "This KICKSY student-project article could not be found.",
      };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) {
    notFound();
  }

  return (
    <EditorialPage className="editorial-page-article">
      <article className="article-container">
        <nav className="editorial-breadcrumb" aria-label="Breadcrumb">
          <Link href="/blog">Field Notes</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{post.title}</span>
        </nav>

        <header className="article-header">
          <p className="eyebrow">KICKSY STUDENT PROJECT · EDUCATIONAL GUIDE</p>
          <h1>{post.title}</h1>
          <p className="editorial-lead">{post.introduction}</p>
          <p className="article-byline">
            Project content by KICKSY Student Project · No publication date
            claimed
          </p>
        </header>

        <div
          className="article-image-placeholder"
          role="img"
          aria-label={`Development illustration placeholder for ${post.title}; no third-party photo used`}
        >
          <span aria-hidden="true">KICKSY FIELD NOTES</span>
          <strong aria-hidden="true">PRE-LOVED · WELL CONSIDERED</strong>
          <small>DEVELOPMENT ILLUSTRATION PLACEHOLDER</small>
        </div>

        <div className="article-body">
          {post.sections.map((section, index) => (
            <section className="article-section" key={section.heading}>
              <p className="eyebrow">FIELD NOTE · {String(index + 1).padStart(2, "0")}</p>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.checklist ? (
                <ul>
                  {section.checklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <aside className="article-note">
            <strong>Educational note</strong>
            <p>
              This guide is general project content, not a physical inspection,
              fit guarantee, repair instruction for every material, or
              authentication service. KICKSY’s displayed sneaker listings are
              fictional demo examples.
            </p>
          </aside>
        </div>

        <Link className="editorial-link article-back-link" href="/blog">
          <span aria-hidden="true">←</span> Back to all field notes
        </Link>
      </article>
    </EditorialPage>
  );
}
