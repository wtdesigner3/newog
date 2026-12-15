import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { cache } from "react";
import {
  ChevronRight,
  Clock,
  Tag,
  ArrowLeft,
  Calendar,
  BookOpen,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { connectDB } from "src/app/lib/config";
import Blog from "src/app/models/Blog";
import {
  PageContainer,
  SectionContainer,
  PublicPageBanner,
} from "src/components/public";

export const revalidate = 3600; // 1 hour ISR

import { CLIENT_BLOGS } from "src/lib/blogData";

// Fallback articles for offline builds and unseeded databases
const FALLBACK_ARTICLES = Object.fromEntries(
  CLIENT_BLOGS.map((b) => [
    b.slug,
    {
      title: b.title,
      category: b.category,
      date: new Date(b.publishedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }),
      readTime: b.readTime,
      image: b.coverImage,
      tags: [b.category, "O.G. Heavy Duty", "Air Conditioners"],
      excerpt: b.excerpt,
      content: b.content,
    },
  ])
);

export async function generateStaticParams() {
  return Object.keys(FALLBACK_ARTICLES).map((slug) => ({
    slug,
  }));
}

const getBlogPost = cache(async (slug) => {
  try {
    await connectDB();
    const post = await Blog.findOne({ slug, isPublished: true }).lean();
    if (post) {
      return {
        ...post,
        publishedAt: post.publishedAt
          ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "March 30, 2022",
      };
    }
  } catch (err) {
    // DB offline fallback
  }

  // Check fallback dictionary
  if (FALLBACK_ARTICLES[slug]) {
    const fb = FALLBACK_ARTICLES[slug];
    return {
      title: fb.title,
      slug: slug,
      category: fb.category,
      coverImage: fb.image,
      publishedAt: fb.date,
      readTime: fb.readTime,
      tags: fb.tags,
      excerpt: fb.excerpt,
      content: fb.content,
    };
  }

  return null;
});

async function getRelatedBlogs(currentSlug) {
  try {
    await connectDB();
    const docs = await Blog.find({ isPublished: true, slug: { $ne: currentSlug } })
      .sort({ sort: 1, createdAt: -1 })
      .limit(4)
      .lean();

    if (docs && docs.length > 0) {
      return docs.map((b) => ({
        slug: b.slug,
        title: b.title,
        category: b.category || "Cooling Engineering",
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
    // Fallback on database failure
  }

  // Fallback from static fallback articles
  return Object.keys(FALLBACK_ARTICLES)
    .filter((s) => s !== currentSlug)
    .slice(0, 4)
    .map((s) => {
      const fb = FALLBACK_ARTICLES[s];
      return {
        slug: s,
        title: fb.title,
        category: fb.category,
        date: fb.date,
        readTime: fb.readTime,
        image: fb.image,
      };
    });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    return { title: "Blog Article | OG Heavy Duty" };
  }

  const title = post.metatag || `${post.title} | OG Heavy Duty`;
  const description = post.metaDescription || post.excerpt || "";

  return {
    title,
    description,
    alternates: {
      canonical: `https://ogheavyduty.in/blogs/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://ogheavyduty.in/blogs/${slug}`,
      siteName: "OG Heavy Duty",
      type: "article",
      images: post.coverImage ? [post.coverImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const relatedBlogs = await getRelatedBlogs(slug);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: `https://ogheavyduty.in/blogs/${slug}`,
    datePublished: post.publishedAt || "2026-10-28",
    publisher: {
      "@type": "Organization",
      name: "OG Heavy Duty",
      logo: "https://ogheavyduty.in/images/og-logo.png",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://ogheavyduty.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Technical Blogs",
        item: "https://ogheavyduty.in/blogs",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `https://ogheavyduty.in/blogs/${slug}`,
      },
    ],
  };

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Blogs", href: "/blogs" },
    { label: post.title },
  ];

  return (
    <>
      {/* ─── Structured Data for SEO ─────────────────────────────────── */}
      <Script
        id="blog-article-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <Script
        id="blog-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* ─── Consistent Public Page Hero Banner ──────────────────────── */}
      <PublicPageBanner
        title={post.title}
        subtitle={post.excerpt || "In-depth engineering analysis and operational protocols from OG Heavy Duty."}
        badge={post.category || "COOLING ENGINEERING"}
        bgImage="/uploads/breadcrumb/1648811523_download.jpg"
        breadcrumbItems={breadcrumbs}
      />

      {/* ─── Main Article Content & Sticky Related Sidebar: Standardized 60px Spacing ───── */}
      <SectionContainer className="py-[60px] bg-[#f8fafc]/50">
        <PageContainer>
          {/* Main Grid: Left Column (Image then Content) + Right Column (Sticky Related Blogs) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* ─── LEFT COLUMN: Hero Image then Article Body ─────────────── */}
            <article className="lg:col-span-8 space-y-6">
              
              {/* 1. Hero Cover Image at Top of Left Column */}
              {post.coverImage && (
                <div className="relative aspect-[16/9] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/90 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] group">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 840px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-102"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none" />

                  {/* Frosted Category Pill on Image */}
                  <div className="absolute top-4 left-4 z-10 pointer-events-none">
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-white/95 backdrop-blur-md text-[#0f7ae0] shadow-md border border-white/60">
                      {post.category || "Cooling Engineering"}
                    </span>
                  </div>
                </div>
              )}

              {/* 2. Article Metadata Strip */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Calendar size={14} className="text-[#0f7ae0]" />
                    <span>{post.publishedAt || "October 2026"}</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock size={14} className="text-[#0f7ae0]" />
                    <span>{post.readTime || "5 min read"}</span>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <ShieldCheck size={14} className="text-[#0f7ae0]" />
                    <span>OG Technical Desk</span>
                  </span>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0f7ae0] bg-blue-50 border border-blue-200/80 px-2.5 py-1 rounded-full">
                  Verified Technical Paper
                </span>
              </div>

              {/* 3. Main Article Body Container */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-2xs">
                {/* Excerpt Lead Callout */}
                {post.excerpt && (
                  <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-blue-50/80 via-slate-50 to-transparent border-l-4 border-[#0f7ae0]">
                    <p className="text-base sm:text-lg font-medium text-slate-800 leading-relaxed italic">
                      &ldquo;{post.excerpt}&rdquo;
                    </p>
                  </div>
                )}

                {/* Rich HTML Body */}
                <div
                  className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:font-bold prose-headings:text-slate-900 prose-headings:tracking-tight prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-p:text-slate-600 prose-p:leading-relaxed prose-p:mb-4 prose-strong:text-slate-900 prose-li:text-slate-600 prose-ul:my-4 prose-ul:space-y-2"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {/* Topic Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 flex items-center gap-1.5">
                      <Tag size={13} className="text-[#0f7ae0]" />
                      <span>Related Topics:</span>
                    </span>
                    {post.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-xs font-medium bg-slate-100 hover:bg-blue-50 hover:text-[#0f7ae0] text-slate-700 px-3 py-1 rounded-full border border-slate-200 transition-colors"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bottom Navigation */}
                <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-start">
                  <Link
                    href="/blogs"
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0f7ae0] hover:text-[#0a4b8a] transition min-h-[44px]"
                  >
                    <ArrowLeft size={16} />
                    <span>Back to all engineering articles</span>
                  </Link>
                </div>
              </div>
            </article>

            {/* ─── RIGHT COLUMN: Sticky Related Blogs Block & Technical Inquiry ─── */}
            <aside className="lg:col-span-4 relative">
              {/* Sticky Container: Pinned at top-28 (112px) throughout the full scroll of the left column */}
              <div
                className="lg:sticky lg:top-28 space-y-6"
                style={{ position: "sticky", top: "112px" }}
              >
                {/* Related Engineering Articles Block */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] p-5 sm:p-6">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-[#0f7ae0] flex items-center justify-center">
                        <BookOpen size={16} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold font-heading text-slate-900">
                          Related Articles
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Cooling Engineering Guides
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f7ae0] bg-blue-50 px-2 py-0.5 rounded">
                      {relatedBlogs.length} Guides
                    </span>
                  </div>

                  {/* Related Articles List */}
                  <div className="space-y-4">
                    {relatedBlogs.map((rel) => (
                      <Link
                        key={rel.slug}
                        href={`/blogs/${rel.slug}`}
                        className="group flex items-start gap-3.5 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/70">
                          <Image
                            src={rel.image || "/images/banner_ac_commercial.jpg"}
                            alt={rel.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            sizes="80px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#0f7ae0] block mb-1">
                            {rel.category}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-[#0f7ae0] transition-colors line-clamp-2 leading-snug">
                            {rel.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={10} className="text-[#0f7ae0]" />
                              {rel.date}
                            </span>
                            <span>•</span>
                            <span>{rel.readTime}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <Link
                      href="/blogs"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:text-[#0f7ae0] hover:border-[#0f7ae0] bg-white transition-all shadow-2xs hover:shadow-xs group"
                    >
                      <span>View All Engineering Articles</span>
                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </PageContainer>
      </SectionContainer>
    </>
  );
}
