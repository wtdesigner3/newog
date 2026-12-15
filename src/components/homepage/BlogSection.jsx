import { BookOpen, Sparkles } from "lucide-react";
import { connectDB } from "src/app/lib/config";
import Blog from "src/app/models/Blog";
import { PageContainer } from "src/components/public";
import BlogCarousel from "./BlogCarousel";
import { CLIENT_BLOGS } from "src/lib/blogData";

// Verified fallback educational articles for robust carousel rendering
export const FALLBACK_BLOGS = CLIENT_BLOGS.map((b, idx) => ({
  id: `fb-${idx + 1}`,
  slug: b.slug,
  title: b.title,
  category: b.category,
  excerpt: b.excerpt,
  date: new Date(b.publishedAt).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }),
  readTime: b.readTime,
  image: b.coverImage,
}));

async function getFeaturedBlogs() {
  try {
    await connectDB();
    const docs = await Blog.find({ isPublished: true })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(8)
      .lean();

    if (docs && docs.length > 0) {
      return docs.map((b) => ({
        id: String(b._id),
        slug: b.slug,
        title: b.title,
        category: b.category || "Air Conditioning Engineering",
        excerpt:
          b.excerpt ||
          b.metaDescription ||
          "Read the full engineering guide from OG Heavy Duty.",
        date: b.publishedAt
          ? new Date(b.publishedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : new Date(b.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
        readTime: b.readTime || "5 min read",
        image: b.coverImage || "/images/banner_ac_commercial.jpg",
      }));
    }
  } catch (err) {
    // Graceful offline fallback
  }
  return FALLBACK_BLOGS;
}

export default async function BlogSection({ badge, title, subtitle }) {
  const blogs = await getFeaturedBlogs();

  return (
    <section
      id="blogs"
      className="relative bg-white py-[60px] overflow-hidden border-b border-slate-200/80"
    >
      {/* Ambient Cool Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-400/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-cyan-400/8 rounded-full blur-3xl pointer-events-none" />

      <PageContainer>
        {/* Section Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#0f7ae0] mb-3 shadow-2xs">
            <BookOpen className="w-4 h-4 text-[#0f7ae0]" />
            <span>{badge || "TECHNICAL ARTICLES & GUIDES"}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-slate-900 tracking-tight leading-[1.15]">
            {title || (
              <>
                Air Conditioning &amp;{" "}
                <span className="text-[#0f7ae0]">Cooling Insights</span>
              </>
            )}
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed font-sans">
            {subtitle || "Educational cooling guides, 52°C tropical engineering benchmarks, and commercial equipment maintenance insights from our certified cooling engineering team."}
          </p>
        </div>

        {/* Carousel Component with Interactive Drag-to-Scroll & Arrow Controls */}
        <BlogCarousel blogs={blogs} />
      </PageContainer>
    </section>
  );
}
