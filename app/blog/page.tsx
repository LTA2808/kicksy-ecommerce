import type { Metadata } from "next";
import Link from "next/link";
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
          eyebrow="THE KICKSY JOURNAL · STUDENT PROJECT"
          title="Field notes for your next pair."
          description="Original educational guides about pre-owned sneaker condition, sizing, care and re-commerce. These articles are project content, not product listings or professional inspection advice."
        />
        <div className="blog-grid">
          {blogPosts.map((post, index) => (
            <article className="blog-card" key={post.slug}>
              <div
                className={`editorial-image-placeholder editorial-placeholder-${index + 1}`}
                role="img"
                aria-label={`Development illustration placeholder for ${post.title}; no third-party photo used`}
              >
                <span aria-hidden="true">KICKSY FIELD NOTES</span>
                <strong aria-hidden="true">{String(index + 1).padStart(2, "0")}</strong>
                <small>ILLUSTRATION PLACEHOLDER</small>
              </div>
              <div className="blog-card-content">
                <p className="eyebrow">STUDENT PROJECT GUIDE · {String(index + 1).padStart(2, "0")}</p>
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
          Written for the KICKSY university project. No author biography,
          publication date, product review or third-party image is implied.
        </p>
      </div>
    </EditorialPage>
  );
}
