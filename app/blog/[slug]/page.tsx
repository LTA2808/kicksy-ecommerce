import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditorialCover from "../../components/editorial-cover";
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
  const postIndex = blogPosts.findIndex((item) => item.slug === slug);
  const post = postIndex >= 0 ? blogPosts[postIndex] : undefined;
  if (!post) {
    notFound();
  }

  const prevPost = postIndex > 0 ? blogPosts[postIndex - 1] : null;
  const nextPost =
    postIndex < blogPosts.length - 1 ? blogPosts[postIndex + 1] : null;

  return (
    <EditorialPage className="editorial-page-article">
      <article className="article-container">
        <nav className="editorial-breadcrumb" aria-label="Breadcrumb">
          <Link href="/blog">Field Notes</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{post.title}</span>
        </nav>

        <header className="article-header">
          <p className="eyebrow">
            KICKSY JOURNAL · FIELD NOTE{" "}
            {String(postIndex + 1).padStart(2, "0")}
          </p>
          <h1>{post.title}</h1>
          <p className="editorial-lead">{post.introduction}</p>
          <p className="article-byline">
            KICKSY Editorial Guide
          </p>
        </header>

        <EditorialCover
          index={postIndex}
          size="hero"
          slug={post.slug}
          title={post.title}
        />

        <nav className="article-toc" aria-label="In this field note">
          <p className="eyebrow">IN THIS GUIDE</p>
          <ol>
            {post.sections.map((section, index) => (
              <li key={section.heading}>
                <a href={`#note-${index + 1}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{section.heading}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="article-body">
          {post.sections.map((section, index) => (
            <section
              className="article-section"
              id={`note-${index + 1}`}
              key={section.heading}
            >
              <p className="eyebrow">
                FIELD NOTE · {String(index + 1).padStart(2, "0")}
              </p>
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
            <strong>Editorial note</strong>
            <p>
              This guide shares general pre-owned sneaker care and evaluation
              tips and does not constitute a fit guarantee or an official
              authentication service.
            </p>
          </aside>
        </div>

        <nav className="article-pager" aria-label="More field notes">
          {prevPost ? (
            <Link className="article-pager-card" href={`/blog/${prevPost.slug}`}>
              <span className="eyebrow">← PREVIOUS GUIDE</span>
              <strong>{prevPost.title}</strong>
            </Link>
          ) : (
            <div />
          )}
          {nextPost ? (
            <Link
              className="article-pager-card article-pager-next"
              href={`/blog/${nextPost.slug}`}
            >
              <span className="eyebrow">NEXT GUIDE →</span>
              <strong>{nextPost.title}</strong>
            </Link>
          ) : null}
        </nav>

        <Link className="editorial-link article-back-link" href="/blog">
          <span aria-hidden="true">←</span> Back to all field notes
        </Link>
      </article>
    </EditorialPage>
  );
}
