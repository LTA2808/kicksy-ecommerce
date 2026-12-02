import type { Metadata } from "next";
import Link from "next/link";
import EditorialCover from "../components/editorial-cover";
import EditorialPage, { EditorialHero } from "../components/editorial-page";
import { blogPosts } from "../data/blog-posts";

export const metadata: Metadata = {
  title: "Sneaker Field Notes — KICKSY",
  description:
    "Five original educational guides to inspecting, sizing, caring for and understanding pre-owned sneakers.",
};

export default function BlogPage() {
  return (
    <EditorialPage>
      <div className="editorial-container">
        <EditorialHero
          eyebrow="THE KICKSY JOURNAL"
          title="Field notes for your next pair."
          description="Original guides on inspecting pre-owned sneakers, grading condition, sizing and everyday care."
        />
        <div className="blog-grid">
          {blogPosts.map((post, index) => (
            <article className="blog-card" key={post.slug}>
              <Link
                aria-label={`Read guide: ${post.title}`}
                className="blog-card-cover-link"
                href={`/blog/${post.slug}`}
              >
                <EditorialCover
                  index={index}
                  slug={post.slug}
                  title={post.title}
                />
              </Link>
              <div className="blog-card-content">
                <div className="blog-card-meta">
                  <p className="eyebrow">
                    FIELD NOTE · {String(index + 1).padStart(2, "0")}
                  </p>
                  <span className="blog-card-count">
                    {post.sections.length} sections
                  </span>
                </div>
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.excerpt}</p>
                <Link className="editorial-link" href={`/blog/${post.slug}`}>
                  Read the guide <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="editorial-disclaimer">
          KICKSY editorial guides are general footwear notes and do not imply
          sponsored reviews or third-party authentication.
        </p>
      </div>
    </EditorialPage>
  );
}
