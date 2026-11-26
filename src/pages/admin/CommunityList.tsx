import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

interface CommunityPage {
  _id: string;
  community: string;
  slug: string;
  updatedAt: string;
  isSelected?: boolean;
}

const API_URL = "https://realtorparth.ca";

export default function CommunityList() {
  const [data, setData] = useState<CommunityPage[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);


  const fetchData = async () => {
  try {
    setLoading(true);

    // 1️⃣ Get all communities
    const communitiesRes = await axios.get(
      `${API_URL}/api/communityDetails/admin/community-pages`
    );

    const communities = communitiesRes.data || [];
    setData(communities);

    // 2️⃣ Get selected communities
    const selectedRes = await axios.get(
      `${API_URL}/api/communityDetails/selected`
    );

    const selectedIds = selectedRes.data.selected || [];

    // 3️⃣ Set selected IDs
    setSelected(selectedIds);

        } catch {
    console.error("Failed to fetch communities");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchData();
  }, []);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelected(checked ? data.map((d) => d._id) : []);
  };

  const handleSaveSelected = async () => {
    try {
      await axios.post(
        `${API_URL}/api/communityDetails/save-selected`,
        { selected }
      );
      alert("✅ Selected communities saved");
    } catch {
      alert("❌ Failed to save selection");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this community page?")) return;
    await axios.delete(
      `${API_URL}/api/communityDetails/admin/community-pages/${id}`
    );
    fetchData();
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold">
          Community Pages
        </h1>

        <Link
          to="/admin/community-form"
          className="px-4 py-2 bg-[#b8860b] text-white rounded-lg text-center"
        >
          + Add Community
        </Link>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {/* ===================== */}
          {/* MOBILE CARDS */}
          {/* ===================== */}
          <div className="space-y-4 md:hidden">
            {data.map((item) => (
              <div
                key={item._id}
                className={`bg-white rounded-xl shadow p-4 border ${
                  selected.includes(item._id)
                    ? "ring-2 ring-[#b8860b]"
                    : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selected.includes(item._id)}
                    onChange={() => toggleSelect(item._id)}
                    className="mt-1 accent-[#b8860b]"
                  />

                  <div className="flex-1 space-y-1">
                    <p className="font-semibold text-lg">
                      {item.community}
                    </p>
                    <p className="text-sm text-gray-600">
                      Slug: {item.slug}
                    </p>
                    <p className="text-sm text-gray-500">
                      Updated:{" "}
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-4">
                  <Link
                    to={`/admin/community-form/edit/${item._id}`}
                    className="text-blue-600 font-semibold"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ===================== */}
          {/* DESKTOP TABLE */}
          {/* ===================== */}
          <div className="hidden md:block">
            <table className="w-full bg-white rounded-xl shadow overflow-hidden">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={
                        selected.length === data.length &&
                        data.length > 0
                      }
                      onChange={(e) =>
                        handleSelectAll(e.target.checked)
                      }
                      className="accent-[#b8860b]"
                    />
                  </th>
                  <th className="text-left p-4">Community</th>
                  <th className="text-left p-4">Slug</th>
                  <th className="text-left p-4">Last Updated</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {data.map((item) => (
                  <tr
                    key={item._id}
                    className={`border-b last:border-0 ${
                      selected.includes(item._id)
                        ? "bg-[#fdf6e3]"
                        : ""
                    }`}
                  >
                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={selected.includes(item._id)}
                        onChange={() => toggleSelect(item._id)}
                        className="accent-[#b8860b]"
                      />
                    </td>

                    <td className="p-4 font-medium">
                      {item.community}
                    </td>
                    <td className="p-4 text-gray-600">
                      {item.slug}
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(
                        item.updatedAt
                      ).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right space-x-4">
                      <Link
                        to={`/admin/community-form/edit/${item._id}`}
                        className="text-blue-600 font-semibold"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-red-600 font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* SAVE BUTTON */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleSaveSelected}
              disabled={selected.length === 0}
              className={`px-8 py-3 rounded-xl font-semibold text-white ${
                selected.length === 0
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-[#b8860b] hover:opacity-90"
              }`}
            >
              Save {selected.length} Selected
            </button>
          </div>
        </>
      )}
    </div>
  );
}


