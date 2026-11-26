import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import { Calendar, ArrowLeft, User } from 'lucide-react';
import DOMPurify from "dompurify";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

/* =========================
   INTERFACE (API SHAPE)
========================= */
interface Blog {
  _id: string;
  title: string;
  author?: string;
  content: string;
  image?: string;
  imageURL?: string;
  tags?: string[];
  slug?: string;
  createdAt: string;
  publishDate?: string;
  schema_question?: string;
  schema_answer?: string;
}

const BASE_URL = 'https://realestate-realist.com';
const API_URL = 'https://realtorparth.ca';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* =========================
     FETCH BLOG FROM API
  ========================= */
  useEffect(() => {
    if (!slug) return;

    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${API_URL}/api/blogging/blogdetail/${slug}`
        );

        if (!res.data) {
          setError('Article not found');
        } else {
          setBlog(res.data);
        }
      } catch (err) {
        console.error('Error fetching blog:', err);
        setError('Failed to load article');
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  /* =========================
     LOADING / ERROR STATES
  ========================= */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-charcoal-light">Loading article…</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-charcoal-dark text-lg">
          {error || 'Article not found'}
        </p>
        <Link to="/blog" className="text-bronze hover:text-bronze-dark transition-colors">
          Back to blog
        </Link>
      </div>
    );
  }

  /* =========================
     NORMALIZE IMAGE + DATE
  ========================= */
  const imageSrc =
    blog.imageURL ||
    (blog.image
      ? `${API_URL}/api/blogging/uploads/${blog.image}`
      : `${BASE_URL}/og-image.jpg`);

  const publishedDate =
    blog.publishDate ||
    (() => {
      const d = new Date(blog.createdAt);
      return isNaN(d.getTime()) ? '' : d.toISOString();
    })();

  const sanitizedContent = DOMPurify.sanitize(blog.content);

  /* =========================
     SEO SCHEMA
  ========================= */
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.content.slice(0, 160),
    image: imageSrc,
    url: `${BASE_URL}/blog/${blog.slug || blog._id}`,
    datePublished: publishedDate,
    author: {
      '@type': 'Person',
      name: blog.author || 'Parth Brahmbhatt',
    },
    publisher: {
      '@type': 'Organization',
      name: 'The Real Estate Realist',
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/parth_black_suite-removebg-preview.png`,
      },
    },
    ...(blog.schema_question &&
      blog.schema_answer && {
      mainEntity: {
        '@type': 'Question',
        name: blog.schema_question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: blog.schema_answer,
        },
      },
    }),
  };

  const breadcrumbs = [
    { label: 'Blog', href: '/blog' },
    { label: blog.title },
  ];

  const breadcrumbSchema = [
    { name: 'Home', url: BASE_URL },
    { name: 'Blog', url: `${BASE_URL}/blog` },
    { name: blog.title, url: `${BASE_URL}/blog/${blog.slug || blog._id}` },
  ];

  /* =========================
     RENDER
  ========================= */
  return (
    <>
      <SEOHead
        title={`${blog.title} | The Real Estate Realist`}
        description={blog.content.slice(0, 160)}
        url={`${BASE_URL}/blog/${blog.slug || blog._id}`}
        type="article"
        schema={articleSchema}
        breadcrumbs={breadcrumbSchema}
        publishedTime={publishedDate}
        author={blog.author || "Parth Brahmbhatt"}
      />

      <main className="min-h-screen pt-40 pb-16 px-4 bg-gray-50/30">
        <article
          className="max-w-5xl mx-auto"
          itemScope
          itemType="https://schema.org/Article"
        >
          <Breadcrumb items={breadcrumbs} />

          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-charcoal-light hover:text-bronze transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>

          {/* FEATURE IMAGE */}
          {imageSrc && (
            <div className="mb-10 bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100">
              <img
                src={imageSrc}
                alt={blog.title}
                className="w-full h-auto object-contain"
              />
            </div>
          )}

          {/* HEADER */}
          <header className="mb-12 text-center">
            <h1
  className="text-3xl md:text-5xl font-bold text-charcoal-dark mb-6 leading-tight"
  itemProp="headline"
>
  {blog.title.replace(/\b\w/g, (char) => char.toUpperCase())}
</h1>

            <div className="flex flex-wrap items-center justify-center gap-6 text-charcoal-light">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{blog.author || "Parth Brahmbhatt"}</span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />

                <time
                  dateTime={publishedDate}
                  itemProp="datePublished"
                >
                  {(() => {
                    if (!publishedDate) return "";

                    const [day, month, year] =
                      publishedDate.split("/");

                    const parsedDate =
                      new Date(
                        `${year}-${month}-${day}`
                      );

                    return parsedDate.toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    );
                  })()}
                </time>
              </div>
            </div>
          </header>

          {/* FAQ BOX */}
          {blog.schema_question &&
            blog.schema_answer && (
              <aside
                className="
              mb-10
              p-8
              bg-bronze/10
              border-l-4
              border-bronze
              rounded-r-2xl
            "
              >
                <h2 className="text-xl font-bold text-bronze-dark mb-4">
                  {blog.schema_question}
                </h2>

                <p className="text-charcoal-dark leading-relaxed">
                  {blog.schema_answer}
                </p>
              </aside>
            )}

          {/* ARTICLE CONTENT */}
          <div
            className="
          bg-white
          rounded-3xl
          shadow-sm
          border
          border-gray-100
          p-6
          md:p-10
          lg:p-12
        "
            itemProp="articleBody"
          >
            {/* <div
  className="
    prose
    prose-lg
    max-w-none
    prose-headings:text-charcoal-dark
    prose-p:text-charcoal
    prose-p:leading-8
    prose-strong:text-charcoal-dark
    prose-a:text-bronze
    prose-a:no-underline
    hover:prose-a:underline
    prose-ul:list-disc
    prose-ol:list-decimal
    prose-img:rounded-xl
    prose-img:shadow-md
  "
  dangerouslySetInnerHTML={{ __html: sanitizedContent }}
/> */}

            <div
  className="
    prose
    prose-lg
    max-w-none

    prose-h1:text-5xl
    prose-h1:font-bold
    prose-h1:mt-12
    prose-h1:mb-6

    prose-h2:text-4xl
    prose-h2:font-bold
    prose-h2:mt-12
    prose-h2:mb-6
    prose-h2:text-charcoal-dark

    prose-h3:text-3xl
    prose-h3:font-semibold
    prose-h3:mt-10
    prose-h3:mb-4

    prose-p:text-charcoal
    prose-p:leading-8
    prose-p:mb-6

    prose-ul:my-6
    prose-li:my-2

    prose-strong:text-charcoal-dark
    prose-a:text-bronze
  "
>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
              >
                {blog.content}
              </ReactMarkdown>
            </div>

            {/* <div
              className="
            prose
            prose-lg
            max-w-none
            prose-headings:text-charcoal-dark
            prose-p:text-charcoal
            prose-p:leading-8
            prose-strong:text-charcoal-dark
          "
            >
              <p className="whitespace-pre-line text-lg leading-8">
                {blog.content}
              </p>
            </div> */}
          </div>
        </article>
      </main>
    </>
  );
}