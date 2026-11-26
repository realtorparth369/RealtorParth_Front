import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BlogPost } from '../../types';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const API_URL = 'https://realtorparth.ca';

export default function AdminBlogs() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/blogging/blogs`);

      const mapped: BlogPost[] = res.data.map((b: any) => ({
        id: b._id,
        title: b.title,
        slug: b.title.toLowerCase().replace(/\s+/g, '-'),
        excerpt: b.content?.slice(0, 120) || '',
        content: b.content,
        cover_image: b.image
          ? `${API_URL}/api/blogging/uploads/${b.image}`
          : b.imageURL,
        author: b.author,
        published_at: b.publishDate || b.createdAt,
        tags: b.tags || [],
        status: b.status || 'draft', // ✅ dynamic
      }));

      setPosts(mapped);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    await axios.delete(`${API_URL}/api/blogging/blogs/${id}`);
    setPosts(posts.filter(p => p.id !== id));
  };

  // ✅ STATUS TOGGLE
  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';

    try {
      // await axios.put(`${API_URL}/api/blogging/blogs/${id}`, {
      //   status: newStatus,
      // });
      await axios.patch(`${API_URL}/api/blogging/blogs/${id}/status`, {
        status: newStatus,
      });

      setPosts(prev =>
        prev.map(p =>
          p.id === id ? { ...p, status: newStatus } : p
        )
      );
    } catch (err) {
      console.error('Status update failed', err);
    }
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(search.toLowerCase()) ||
    post.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
  );

  const statusStyle = (status: string) =>
    status === 'published'
      ? 'bg-green-100 text-green-700'
      : 'bg-yellow-100 text-yellow-700';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-charcoal-dark">
            Blog Management
          </h1>
          <p className="text-gray-500">
            Create, edit, and manage your SEO articles.
          </p>
        </div>

        <button
          onClick={() => navigate('/admin/blogs/new')}
          className="btn-primary px-4 py-2 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search posts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-bronze focus:ring-1 focus:ring-bronze"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12 text-gray-400">
          Loading posts...
        </div>
      )}

      {/* ===================== */}
      {/* MOBILE / TABLET CARDS */}
      {/* ===================== */}
      {!loading && (
        <div className="space-y-4 md:hidden">
          {filteredPosts.map(post => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
            >
              <div className="flex gap-4">
                <img
                  src={post.cover_image}
                  alt=""
                  className="w-20 h-20 rounded-lg object-cover bg-gray-100"
                />

                <div className="flex-1">
                  <h3 className="font-bold text-charcoal-dark line-clamp-2">
                    {post.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {post.tags.map(tag => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${statusStyle(post.status)}`}>
                      {post.status}
                    </span>

                    {/* ✅ SWITCH */}
                    <button
                      onClick={() => handleStatusToggle(post.id, post.status)}
                      className={`w-10 h-5 flex items-center rounded-full p-1 transition ${post.status === 'published' ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                    >
                      <div
                        className={`bg-white w-4 h-4 rounded-full shadow transform transition ${post.status === 'published' ? 'translate-x-5' : ''
                          }`}
                      />
                    </button>

                    <span className="text-xs text-gray-500">
                      {post.published_at}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => navigate(`/admin/blogs/${post.id}`)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {filteredPosts.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No posts found.
            </div>
          )}
        </div>
      )}

      {/* ===================== */}
      {/* DESKTOP TABLE */}
      {/* ===================== */}
      {!loading && (
        <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Article</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPosts.map(post => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                        <img
                          src={post.cover_image}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-charcoal-dark line-clamp-1">
                          {post.title}
                        </h3>

                        {/* ✅ TAGS (same style, improved wrapping) */}
                        <div className="flex flex-wrap gap-2 mt-1 max-w-[500px]">
                          {post.tags && post.tags.length > 0 ? (
                            post.tags.map(tag => (
                              <span
                                key={tag}
                                className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full whitespace-nowrap"
                              >
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">No tags</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${statusStyle(post.status)}`}>
                        {post.status}
                      </span>

                      {/* ✅ SWITCH */}
                      <button
                        onClick={() => handleStatusToggle(post.id, post.status)}
                        className={`w-10 h-5 flex items-center rounded-full p-1 transition ${post.status === 'published' ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow transform transition ${post.status === 'published' ? 'translate-x-5' : ''
                            }`}
                        />
                      </button>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {post.published_at}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => navigate(`/admin/blogs/${post.id}`)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}



