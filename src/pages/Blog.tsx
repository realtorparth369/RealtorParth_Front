import { useEffect, useState } from 'react';
import axios from 'axios';
import { Blog as BlogType } from '../types';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import OptimizedImage from '../components/OptimizedImage';
import ReadablePackPage from '../components/ReadablePackPage';

const API_URL = 'https://realtorparth.ca';

export default function Blog() {
  const [blogs, setBlogs] = useState<BlogType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // ✅ ONLY FETCH PUBLISHED BLOGS
        const res = await axios.get(
          `${API_URL}/api/blogging/blogs?status=published`
        );

        const posts = Array.isArray(res.data) ? res.data : [];

        const mappedBlogs: BlogType[] = posts.map((post: any) => {
          const parsed = new DOMParser().parseFromString(post.content || "", "text/html");

          let excerpt =
            parsed.querySelector("p")?.textContent ||
            parsed.body?.textContent ||
            "";

          excerpt = excerpt.replace(/\s+/g, " ").trim();

          if (excerpt.length > 180) {
            excerpt = excerpt.substring(0, 180).trim() + "...";
          }

          return {
            id: post._id,
            title: post.title,
            slug: post.slug || post._id,
            content: excerpt,
            image_url:
              post.imageURL ||
              (post.image
                ? `${API_URL}/api/blogging/uploads/${post.image}`
                : undefined),
            created_at: post.publishDate || post.createdAt,
            updated_at: post.updatedAt || post.createdAt || "",
            published: post.status ? post.status === "published" : true,
            schema_question: post.tags?.[0] || null,
          };
        });
        setBlogs(mappedBlogs);
      } catch (err) {
        console.error('Failed to fetch blogs:', err);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <ReadablePackPage path="/blog">
      <main className="pb-20 px-4 max-w-7xl mx-auto min-h-[60vh] bg-gray-50/30">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-charcoal-dark mb-4">
            Market Insights & Advice
          </h2>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Articles from Parth Brahmbhatt, REALTOR® with Diamond Realty & Associates Ltd., for Airdrie and Calgary buyers and sellers.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-charcoal-light">
              Loading articles...
            </p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-12 glass-card rounded-lg">
            <p className="text-charcoal">
              The dated notes above are the current articles on this site. More posts will appear here when they are published.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {blogs.map((blog) => (
              <div
                key={blog.id}
                className="
              group
              bg-white
              rounded-2xl
              overflow-hidden
              shadow-sm
              border
              border-gray-100
              hover:shadow-xl
              transition-all
              duration-300
              hover:-translate-y-1
            "
              >
                {/* IMAGE */}
                <Link
                  to={`/blog/${blog.slug}`}
                  className="block bg-white"
                >
                  {blog.image_url ? (
                    <div className="aspect-[3/2] bg-white overflow-hidden">
                      <OptimizedImage
                        src={blog.image_url}
                        alt={blog.title}
                        className="
                      w-full
                      h-full
                      object-contain
                      transition-transform
                      duration-700
                      group-hover:scale-105
                    "
                      />
                    </div>
                  ) : (
                    <div className="aspect-[3/2] flex items-center justify-center bg-gray-100 text-gray-300">
                      <BookOpen className="w-10 h-10" />
                    </div>
                  )}
                </Link>

                {/* CONTENT */}
                <div className="p-6">
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="block group-hover:text-bronze transition-colors"
                  >
                    <h2 className="text-xl font-bold text-charcoal-dark mb-3 line-clamp-2">
                      {blog.title}
                    </h2>
                  </Link>

                  {blog.schema_question && (
                    <div className="mb-4 text-xs font-semibold text-bronze uppercase tracking-wider">
                      {blog.schema_question}
                    </div>
                  )}

                  {blog.created_at && (
                    <p className="text-xs text-charcoal-light mb-3">
                      <time dateTime={blog.created_at}>
                        {new Date(blog.created_at).toLocaleDateString('en-CA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </time>
                    </p>
                  )}

                  <p className="text-charcoal text-sm leading-relaxed line-clamp-3 mb-6">
                    {blog.content}
                  </p>

                  <Link
                    to={`/blog/${blog.slug}`}
                    className="inline-flex items-center text-bronze font-bold hover:text-bronze-dark"
                  >
                    Read Article

                    <ArrowRight
                      className="
                    ml-2
                    w-4
                    h-4
                    transition-transform
                    group-hover:translate-x-1
                  "
                    />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </ReadablePackPage>
  );
}