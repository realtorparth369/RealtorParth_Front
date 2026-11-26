import { useState, useEffect, ChangeEvent } from "react";
import axios from "axios";
import { Plus, Download, FileText, Trash2, X } from "lucide-react";

/* ============================
   TYPES
============================ */
interface Resource {
  _id: string;
  title: string;
  fileUrl: string;
  downloads: number;
  createdAt: string;
}

const API_URL = 'https://realtorparth.ca';

/* ============================
   COMPONENT
============================ */
export default function AdminResources(): JSX.Element {
  /* ============================
     STATE
  ============================ */
  const [resources, setResources] = useState<Resource[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetching, setFetching] = useState<boolean>(true);

  /* ============================
     FETCH RESOURCES
  ============================ */
  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async (): Promise<void> => {
    try {
      setFetching(true);

      const res = await axios.get(`${API_URL}/api/resources`);

      // SAFE HANDLING (Prevents map error)
      if (Array.isArray(res.data)) {
        setResources(res.data);
      } else if (Array.isArray(res.data?.data)) {
        setResources(res.data.data);
      } else {
        setResources([]);
      }
    } catch (error) {
      console.error("Failed to fetch resources", error);
      setResources([]);
    } finally {
      setFetching(false);
    }
  };

  /* ============================
     FILE CHANGE
  ============================ */
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  /* ============================
     UPLOAD
  ============================ */
  const handleUpload = async (): Promise<void> => {
    if (!title || !file) {
      alert("Please enter title and select file");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", title);
      formData.append("file", file);

      await axios.post(`${API_URL}/api/resources/upload`, formData);

      setTitle("");
      setFile(null);
      setIsModalOpen(false);

      await fetchResources();
    } catch (error) {
      console.error("Upload failed", error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  /* ============================
     DELETE
  ============================ */
  const handleDelete = async (id: string): Promise<void> => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this resource?"
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/api/resources/${id}`);
      await fetchResources();
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  /* ============================
     RENDER
  ============================ */
  return (
    <div className="space-y-6">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-dark">
            Resource Management
          </h1>
          <p className="text-gray-500">
            Manage downloadable guides and PDF resources.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary px-4 py-2 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Upload New Resource
        </button>
      </div>

      {/* ================= RESOURCE LIST ================= */}
      {fetching ? (
        <p className="text-gray-500">Loading resources...</p>
      ) : resources.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border text-center text-gray-500">
          No resources found.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {resources.map((resource) => (
            <div
              key={resource._id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center text-red-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-charcoal-dark">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    PDF • {resource.downloads} Downloads
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`https://realtorparth.ca/api/resources/download/${resource._id}`}
                //   href={`https://realtorparth.ca${resource.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-gray-400 hover:text-bronze transition-colors"
                >
                  <Download className="w-5 h-5" />
                </a>

                <button
                  onClick={() => handleDelete(resource._id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= MODAL ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 relative shadow-lg">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-4">
              Upload New Resource
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Resource Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Enter title"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">
                Upload File (PDF)
              </label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={loading}
              className="btn-primary w-full py-2 rounded-lg"
            >
              {loading ? "Uploading..." : "Save Resource"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


