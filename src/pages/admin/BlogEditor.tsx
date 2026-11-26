import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';

interface BlogFormData {
  title: string;
  author: string;
  content: string;
  tags: string;
  imageURL?: string;
  publishDate?: string;
}

const API_URL = 'https://realtorparth.ca';
// const API_URL = 'http://localhost:4000';

export default function BlogEditor() {
  const navigate = useNavigate();
  const { id } = useParams(); // 👈 detect edit mode
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<BlogFormData>({
    title: '',
    author: 'Parth Brahmbhatt',
    content: '',
    tags: '',
    imageURL: '',
    publishDate: '',
  });

  /* ===============================
     FETCH BLOG ON EDIT
  =============================== */

  useEffect(() => {
    if (!id) return;

    const fetchBlog = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/api/blogging/blogs`);

        const blog = res.data.find((b: any) => b._id === id);
        if (!blog) throw new Error('Blog not found');

        setFormData({
          title: blog.title,
          author: blog.author,
          content: blog.content,
          tags: (blog.tags || []).join(', '),
          imageURL: blog.imageURL || '',
          publishDate: blog.publishDate || '',
        });

        if (blog.imageURL) {
          setImageMode('url');
          setPreview(blog.imageURL);
        } else if (blog.image) {
          setImageMode('upload');
          setPreview(`${API_URL}/api/blogging/uploads/${blog.image}`);
        }
      } catch (err) {
        console.error('Failed to fetch blog:', err);
        alert('Failed to load blog');
        navigate('/admin/blogs');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id, navigate]);


  /* ===============================
     HANDLERS
  =============================== */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  /* ===============================
     SAVE (CREATE / UPDATE)
  =============================== */
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (imageMode === 'upload' && imageFile) {
        const data = new FormData();
        data.append('title', formData.title);
        data.append('author', formData.author);
        data.append('content', formData.content);
        data.append('tags', formData.tags);
        data.append('publishDate', formData.publishDate || '');
        data.append('image', imageFile);

        if (isEdit) {
          await axios.put(`${API_URL}/api/blogging/blogs/${id}`, data);
        } else {
          await axios.post(`${API_URL}/api/blogging/addblog`, data);
        }
      } else {
        const payload = {
          title: formData.title,
          author: formData.author,
          content: formData.content,
          tags: formData.tags,
          imageURL: formData.imageURL,
          publishDate: formData.publishDate,
        };

        if (isEdit) {
          await axios.put(`${API_URL}/api/blogging/blogs/${id}`, payload);
        } else {
          await axios.post(`${API_URL}/api/blogging/addblog`, payload);
        }
      }

      navigate('/admin/blogs');
    } catch (err) {
      console.error(err);
      alert('Failed to save blog');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading blog...</div>;
  }

  /* ===============================
     UI (UNCHANGED)
  =============================== */


  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto px-4 sm:px-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/blogs')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>

          <h1 className="text-xl sm:text-2xl font-bold text-charcoal-dark">
            {isEdit ? 'Edit Blog Post' : 'New Blog Post'}
          </h1>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-6 py-2 bg-bronze text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-bronze-dark"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isEdit ? 'Update' : 'Publish'}
        </button>
      </div>

      {/* GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">

        {/* MAIN CONTENT */}
        <div className="lg:col-span-2 space-y-6">

          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border space-y-4">

            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Blog title"
              className="w-full text-lg sm:text-xl font-semibold border rounded-xl px-4 py-3"
              required
            />

            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={14}
              placeholder="Write your content here..."
              className="w-full border rounded-xl px-4 py-3 font-mono text-sm"
              required
            />
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">

          {/* META */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border space-y-4">

            <input
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Author"
              className="w-full border rounded-lg px-4 py-2"
            />

            <input
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="Tags (comma separated)"
              className="w-full border rounded-lg px-4 py-2"
            />

            <input
              type="date"
              value={
                formData.publishDate
                  ? formData.publishDate.split('/').reverse().join('-')
                  : ''
              }
              onChange={(e) => {
                const [year, month, day] = e.target.value.split('-');
                setFormData({
                  ...formData,
                  publishDate: `${day}/${month}/${year}`,
                });
              }}
              className="w-full border rounded-lg px-4 py-2"
            />
          </div>

          {/* IMAGE */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border space-y-4">

            {/* Toggle Buttons */}
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setImageMode('upload')}
                className={`flex-1 py-2 rounded-lg font-bold ${imageMode === 'upload'
                    ? 'bg-bronze text-white'
                    : 'border'
                  }`}
              >
                Upload
              </button>

              <button
                type="button"
                onClick={() => setImageMode('url')}
                className={`flex-1 py-2 rounded-lg font-bold ${imageMode === 'url'
                    ? 'bg-bronze text-white'
                    : 'border'
                  }`}
              >
                URL
              </button>
            </div>

            {imageMode === 'upload' ? (
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full"
              />
            ) : (
              <input
                name="imageURL"
                value={formData.imageURL}
                onChange={handleChange}
                placeholder="Image URL"
                className="w-full border rounded-lg px-4 py-2"
              />
            )}

            {preview && (
              <img
                src={preview}
                className="rounded-lg max-h-48 w-full object-cover"
              />
            )}
          </div>
        </div>
      </div>
    </form>
  );
}