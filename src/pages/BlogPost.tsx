import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import { Calendar, ArrowLeft, User } from 'lucide-react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import {
  SITE_URL,
  absoluteUrl,
  asSiteOrigin,
  plainTextExcerpt,
} from '../constants/site';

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

const API_ORIGIN = asSiteOrigin(SITE_URL);

function isBlogRecord(value: unknown): value is Blog {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return typeof record.title === 'string' && typeof record._id === 'string';
}

function unwrapBlogPayload(payload: unknown): Blog | null {
  if (isBlogRecord(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (isBlogRecord(record.blog)) return record.blog;
    if (isBlogRecord(record.data)) return record.data;
  }
  return null;
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(
          `${API_ORIGIN}/api/blogging/blogdetail/${encodeURIComponent(slug)}`
        );

        const record = unwrapBlogPayload(res.data);
        if (!record) {
          setBlog(null);
          setError('Article not found');
        } else {
          setBlog({
            ...record,
            content: typeof record.content === 'string' ? record.content : '',
          });
        }
      } catch (err) {
        console.error('Error fetching blog:', err);
        setBlog(null);
        setError('Failed to load article');
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <SEOHead
          title="Loading article | Realtor Parth"
          description="Loading an Airdrie and Calgary real estate article from Realtor Parth."
          url={slug ? absoluteUrl(`/blog/${slug}`) : absoluteUrl('/blog')}
          robots="noindex, follow"
        />
        <p className="text-charcoal-light">Loading article…</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <SEOHead
          title="Article not found | Realtor Parth"
          description="This blog article is not available. Browse other Airdrie and Calgary real estate posts."
          url={slug ? absoluteUrl(`/blog/${slug}`) : absoluteUrl('/blog')}
          robots="noindex, follow"
        />
        <p className="text-charcoal-dark text-lg">
          {error || 'Article not found'}
        </p>
        <Link to="/blog" className="text-bronze hover:text-bronze-dark transition-colors">
          Back to blog
        </Link>
      </div>
    );
  }

  const imageSrc =
    blog.imageURL ||
    (blog.image
      ? `${API_ORIGIN}/api/blogging/uploads/${blog.image}`
      : `${SITE_URL}/og-image.webp`);

  const publishedDate =
    blog.publishDate ||
    (() => {
      const d = new Date(blog.createdAt);
      return isNaN(d.getTime()) ? '' : d.toISOString();
    })();

  const excerpt = plainTextExcerpt(blog.content, 160) || blog.title;
  const postPath = `/blog/${blog.slug || blog._id}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: excerpt,
    image: imageSrc,
    url: absoluteUrl(postPath),
    datePublished: publishedDate,
    author: {
      '@type': 'Person',
      name: blog.author || 'Parth Brahmbhatt',
      url: absoluteUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: 'The Real Estate Realist',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/parth_black_suite-removebg-preview.png`,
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
    { name: 'Home', url: absoluteUrl('/') },
    { name: 'Blog', url: absoluteUrl('/blog') },
    { name: blog.title, url: absoluteUrl(postPath) },
  ];

  return (
    <>
      <SEOHead
        title={`${blog.title} | Realtor Parth`}
        description={excerpt}
        image={imageSrc}
        url={absoluteUrl(postPath)}
        type="article"
        schema={articleSchema}
        breadcrumbs={breadcrumbSchema}
        publishedTime={publishedDate}
        author={blog.author || 'Parth Brahmbhatt'}
      />

      <main className="min-h-screen pt-40 pb-16 px-4 bg-gray-50/30">
        <article
          className="max-w-5xl mx-auto"
          itemScope
          itemType="https://schema.org/BlogPosting"
        >
          <Breadcrumb items={breadcrumbs} />

          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-charcoal-light hover:text-bronze transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>

          {imageSrc && (
            <div className="mb-10 bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100">
              <img
                src={imageSrc}
                alt={blog.title}
                className="w-full h-auto object-contain"
              />
            </div>
          )}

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
                <span>{blog.author || 'Parth Brahmbhatt'}, REALTOR® · Diamond Realty & Associates Ltd.</span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />

                <time
                  dateTime={publishedDate}
                  itemProp="datePublished"
                >
                  {(() => {
                    if (!publishedDate) return '';

                    if (publishedDate.includes('/')) {
                      const [day, month, year] = publishedDate.split('/');
                      const parsedDate = new Date(`${year}-${month}-${day}`);
                      if (!isNaN(parsedDate.getTime())) {
                        return parsedDate.toLocaleDateString('en-CA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        });
                      }
                    }

                    const parsed = new Date(publishedDate);
                    if (isNaN(parsed.getTime())) return publishedDate;
                    return parsed.toLocaleDateString('en-CA', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    });
                  })()}
                </time>
              </div>
            </div>
          </header>

          {blog.schema_question && blog.schema_answer && (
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
          </div>
          <p className="mt-8 text-sm text-charcoal-light text-center">
            Prepared for readers of Realtor Parth. Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., serving Airdrie and Calgary, Alberta.
            This article is general information, not legal, tax, or mortgage advice.
          </p>
        </article>
      </main>
    </>
  );
}
