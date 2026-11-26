import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { COMMUNITY_OPTIONS } from "../../constants/communities";
import { ArrowLeft } from "lucide-react";

const API_URL = "https://realtorparth.ca";

type CommunityFormData = {
  community: string;
  slug: string;
  tagline: string;
  description: string;
  downtown: string;
  airport: string;
  mall: string;
  keyFeatures: string;
  startingPrice: string;
  avgDaysOnMarket: string;
  propertyType: string;
  metaTitle: string;
  metaDescription: string;
  schools: string;
  safety: string;
};

const emptyForm: CommunityFormData = {
  community: "",
  slug: "",
  tagline: "",
  description: "",
  downtown: "",
  airport: "",
  mall: "",
  keyFeatures: "",
  startingPrice: "",
  avgDaysOnMarket: "",
  propertyType: "",
  metaTitle: "",
  metaDescription: "",
  schools: "",
  safety: "",
};

export default function CommunityForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [form, setForm] =
    useState<CommunityFormData>(emptyForm);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* =========================================================
     CHANGE
  ========================================================= */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =========================================================
     FETCH COMMUNITY FOR EDIT
  ========================================================= */

  useEffect(() => {
    if (!id) {
      setForm(emptyForm);
      return;
    }

    const fetchCommunity = async () => {
      try {
        setLoading(true);
        setError("");

        console.log(
          "Loading community for edit:",
          id
        );

        const response = await axios.get(
          `${API_URL}/api/communityDetails/admin/community-pages/${id}`
        );

        const d = response.data;

        console.log(
          "Community loaded:",
          d
        );

        setForm({
          community: d.community || "",
          slug: d.slug || "",
          tagline: d.tagline || "",
          description: d.description || "",

          downtown:
            d.commute?.downtown || "",

          airport:
            d.commute?.airport || "",

          mall:
            d.commute?.mall || "",

          keyFeatures:
            Array.isArray(d.keyFeatures)
              ? d.keyFeatures.join(", ")
              : d.keyFeatures || "",

          startingPrice:
            d.marketSnapshot?.startingPrice || "",

          avgDaysOnMarket:
            d.marketSnapshot?.avgDaysOnMarket || "",

          propertyType:
            d.marketSnapshot?.propertyType || "",

          metaTitle:
            d.seo?.metaTitle || "",

          metaDescription:
            d.seo?.metaDescription || "",

          schools:
            d.schools || "",

          safety:
            d.safety || "",
        });
      } catch (err: any) {
        console.error(
          "Failed to load community:",
          err?.response?.data || err
        );

        const message =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load community page.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunity();
  }, [id]);

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    /* -------------------------------------------------------
       VALIDATION
    ------------------------------------------------------- */

    if (!form.community.trim()) {
      alert("Please enter a community name.");
      return;
    }

    if (!form.slug.trim()) {
      alert("Please enter a slug.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      /* -----------------------------------------------------
         FORM DATA
      ----------------------------------------------------- */

      const payload = new FormData();

      Object.entries(form).forEach(
        ([key, value]) => {
          payload.append(
            key,
            value
          );
        }
      );

      /* -----------------------------------------------------
         CREATE
      ----------------------------------------------------- */

      if (!id) {
        console.log(
          "Creating new community..."
        );

        const response =
          await axios.post(
            `${API_URL}/api/communityDetails/admin/community-pages`,
            payload
          );

        console.log(
          "Create response:",
          response.data
        );

        if (!response.data?._id) {
          throw new Error(
            "Community was not created successfully."
          );
        }

        console.log(
          "Community created successfully:",
          response.data._id
        );

        /*
         * Navigate to community list
         */
        navigate(
          "/admin/community-list",
          {
            replace: true,
          }
        );

        return;
      }

      /* -----------------------------------------------------
         UPDATE
      ----------------------------------------------------- */

      console.log(
        "Updating community:",
        id
      );

      const response =
        await axios.put(
          `${API_URL}/api/communityDetails/admin/community-pages/${id}`,
          payload
        );

      console.log(
        "Update response:",
        response.data
      );

      if (!response.data?._id) {
        throw new Error(
          "Community was not updated successfully."
        );
      }

      console.log(
        "Community updated successfully:",
        response.data._id
      );

      /*
       * Navigate back to community list
       *
       * replace prevents the edit page from
       * remaining in browser history.
       */
      navigate(
        "/admin/community-list",
        {
          replace: true,
        }
      );
    } catch (err: any) {
      console.error(
        "Save community failed:",
        err?.response?.data || err
      );

      const status =
        err?.response?.status;

      const serverError =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save community.";

      /* -----------------------------------------------------
         DUPLICATE SLUG
      ----------------------------------------------------- */

      if (
        status === 409 ||
        serverError.includes("E11000") ||
        serverError.includes("duplicate key") ||
        serverError.includes("slug_1")
      ) {
        alert(
          "This slug already exists. Please choose a different slug."
        );

        return;
      }

      /* -----------------------------------------------------
         NOT FOUND
      ----------------------------------------------------- */

      if (
        status === 404 &&
        id
      ) {
        alert(
          "This community could not be found. It may have been deleted."
        );

        return;
      }

      /* -----------------------------------------------------
         VALIDATION
      ----------------------------------------------------- */

      if (status === 400) {
        alert(
          serverError ||
            "Please check the community information."
        );

        return;
      }

      /* -----------------------------------------------------
         GENERIC ERROR
      ----------------------------------------------------- */

      alert(
        serverError
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     BACK
  ========================================================= */

  const handleBack = () => {
    if (saving) {
      return;
    }

    navigate(
      "/admin/community-list"
    );
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#b8860b]" />

          <p className="mt-4 text-gray-500">
            Loading community...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <div className="mx-auto max-w-4xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={handleBack}
              disabled={saving}
              className="rounded-lg p-2 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {id
                  ? "Edit Community Page"
                  : "Create Community Page"}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {id
                  ? "Update neighborhood information"
                  : "Create a new neighborhood page"}
              </p>
            </div>

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl bg-white p-6 shadow"
        >

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <div>
            <h2 className="mb-5 text-lg font-bold text-gray-900">
              Basic Information
            </h2>

            {/* COMMUNITY */}

            <div>
              <label className="mb-1 block font-semibold">
                Community Name
              </label>

              <input
                type="text"
                name="community"
                value={form.community}
                onChange={handleChange}
                placeholder="Enter or select community"
                list="community-options"
                required
                className="w-full rounded-lg border p-3"
              />

              <datalist id="community-options">
                {COMMUNITY_OPTIONS.map(
                  (opt) => (
                    <option
                      key={opt.value}
                      value={opt.label}
                    />
                  )
                )}
              </datalist>
            </div>

            {/* SLUG */}

            <div className="mt-5">
              <label className="mb-1 block font-semibold">
                Slug
              </label>

              <input
                name="slug"
                placeholder="kings-heights"
                value={form.slug}
                onChange={handleChange}
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            {/* TAGLINE */}

            <div className="mt-5">
              <label className="mb-1 block font-semibold">
                Hero Tagline
              </label>

              <input
                name="tagline"
                value={form.tagline}
                onChange={handleChange}
                placeholder="Discover life in Kings Heights"
                className="w-full rounded-lg border p-3"
              />
            </div>

            {/* DESCRIPTION */}

            <div className="mt-5">
              <label className="mb-1 block font-semibold">
                Description
              </label>

              <textarea
                name="description"
                rows={5}
                value={form.description}
                onChange={handleChange}
                placeholder="Community description..."
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          {/* =================================================
              COMMUTE
          ================================================= */}

          <div>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Commute Times
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Downtown
                </label>

                <input
                  name="downtown"
                  placeholder="30 min"
                  onChange={handleChange}
                  value={form.downtown}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Airport
                </label>

                <input
                  name="airport"
                  placeholder="20 min"
                  onChange={handleChange}
                  value={form.airport}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Mall
                </label>

                <input
                  name="mall"
                  placeholder="10 min"
                  onChange={handleChange}
                  value={form.mall}
                  className="w-full rounded-lg border p-3"
                />
              </div>

            </div>
          </div>

          {/* =================================================
              KEY FEATURES
          ================================================= */}

          <div>
            <label className="mb-1 block font-semibold">
              Key Features
            </label>

            <textarea
              name="keyFeatures"
              value={form.keyFeatures}
              onChange={handleChange}
              placeholder="Parks, Schools, Transit, Shopping"
              rows={4}
              className="w-full rounded-lg border p-3"
            />

            <p className="mt-1 text-xs text-gray-500">
              Enter features separated by commas.
            </p>
          </div>

          {/* =================================================
              MARKET SNAPSHOT
          ================================================= */}

          <div>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Market Snapshot
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Starting Price
                </label>

                <input
                  name="startingPrice"
                  placeholder="$500,000"
                  onChange={handleChange}
                  value={form.startingPrice}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Average Days on Market
                </label>

                <input
                  name="avgDaysOnMarket"
                  placeholder="25"
                  type="number"
                  onChange={handleChange}
                  value={form.avgDaysOnMarket}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Property Type
                </label>

                <input
                  name="propertyType"
                  placeholder="Detached, Townhouse"
                  onChange={handleChange}
                  value={form.propertyType}
                  className="w-full rounded-lg border p-3"
                />
              </div>

            </div>
          </div>

          {/* =================================================
              RATINGS
          ================================================= */}

          <div>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Community Ratings
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Schools
                </label>

                <input
                  name="schools"
                  placeholder="8.5 / 10"
                  onChange={handleChange}
                  value={form.schools}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Safety
                </label>

                <input
                  name="safety"
                  placeholder="9 / 10"
                  onChange={handleChange}
                  value={form.safety}
                  className="w-full rounded-lg border p-3"
                />
              </div>

            </div>
          </div>

          {/* =================================================
              SEO
          ================================================= */}

          <div>
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              SEO
            </h2>

            <div>
              <label className="mb-1 block font-semibold">
                SEO Title
              </label>

              <input
                name="metaTitle"
                placeholder="Kings Heights Calgary"
                onChange={handleChange}
                value={form.metaTitle}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div className="mt-5">
              <label className="mb-1 block font-semibold">
                SEO Description
              </label>

              <textarea
                name="metaDescription"
                placeholder="Learn about Kings Heights..."
                rows={4}
                onChange={handleChange}
                value={form.metaDescription}
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          {/* =================================================
              BUTTONS
          ================================================= */}

          <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={handleBack}
              disabled={saving}
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className={`rounded-xl px-6 py-3 font-semibold text-white transition ${
                saving
                  ? "cursor-not-allowed bg-gray-400"
                  : "bg-[#b8860b] hover:bg-[#a87509]"
              }`}
            >
              {saving
                ? id
                  ? "Updating..."
                  : "Creating..."
                : id
                ? "Update Community"
                : "Save Community"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}






























// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import axios from "axios";
// import { COMMUNITY_OPTIONS } from "../../constants/communities";
// import { ArrowLeft } from "lucide-react";


// const API_URL = 'https://realtorparth.ca';

// export default function CommunityForm() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     community: "",
//     slug: "",
//     tagline: "",
//     description: "",
//     downtown: "",
//     airport: "",
//     mall: "",
//     keyFeatures: "",
//     startingPrice: "",
//     avgDaysOnMarket: "",
//     propertyType: "",
//     metaTitle: "",
//     metaDescription: "",
//     schools: "",
//     safety: "",
//   });

//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
//   ) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     const payload = new FormData();
//     Object.entries(form).forEach(([k, v]) => payload.append(k, v));

//     await axios.post(`${API_URL}/api/communityDetails/admin/community-pages`, payload);
//     navigate("/admin/community-list");
//   };

//   useEffect(() => {
//     if (!id) return;

//     axios
//       .get(`${API_URL}/api/communityDetails/admin/community-pages/${id}`)
//       .then(res => {
//         const d = res.data;
//         setForm({
//           community: d.community,
//           slug: d.slug,
//           tagline: d.tagline || "",
//           description: d.description || "",
//           downtown: d.commute?.downtown || "",
//           airport: d.commute?.airport || "",
//           mall: d.commute?.mall || "",
//           keyFeatures: (d.keyFeatures || []).join(", "),
//           startingPrice: d.marketSnapshot?.startingPrice || "",
//           avgDaysOnMarket: d.marketSnapshot?.avgDaysOnMarket || "",
//           propertyType: d.marketSnapshot?.propertyType || "",
//           metaTitle: d.seo?.metaTitle || "",
//           metaDescription: d.seo?.metaDescription || "",
//           schools: d.schools || "",
//           safety: d.safety || "",
//         });
//       });
//   }, [id]);

//   return (
//     <div className="max-w-4xl mx-auto p-6">

//       {/* HEADER ROW */}
//       <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             onClick={() => navigate("/admin/community-list")}
//             className="p-2 rounded-lg hover:bg-gray-100 transition"
//           >
//             <ArrowLeft className="w-5 h-5 text-gray-600" />
//           </button>

//           <h1 className="text-2xl font-bold">
//             {id ? "Edit Community Page" : "Create Community Page"}
//           </h1>
//         </div>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl shadow">

//         {/* COMMUNITY (Editable with suggestions) */}
//         <div>
//           <label className="block font-semibold mb-1">
//             Community Name
//           </label>

//           <input
//             type="text"
//             name="community"
//             value={form.community}
//             onChange={handleChange}
//             placeholder="Enter or select community"
//             list="community-options"
//             required
//             className="w-full border rounded-lg p-3"
//           />

//           <datalist id="community-options">
//             {COMMUNITY_OPTIONS.map(opt => (
//               <option key={opt.value} value={opt.label} />
//             ))}
//           </datalist>
//         </div>

//         {/* SLUG */}
//         <div>
//           <label className="block font-semibold mb-1">
//             Slug
//           </label>
//           <input
//             name="slug"
//             placeholder="kings-heights"
//             value={form.slug}
//             onChange={handleChange}
//             className="w-full border rounded-lg p-3"
//             required
//           />
//         </div>

//         {/* TAGLINE */}
//         <div>
//           <label className="block font-semibold mb-1">
//             Hero Tagline
//           </label>
//           <input
//             name="tagline"
//             value={form.tagline}
//             onChange={handleChange}
//             className="w-full border rounded-lg p-3"
//           />
//         </div>

//         {/* DESCRIPTION */}
//         <div>
//           <label className="block font-semibold mb-1">
//             Description
//           </label>
//           <textarea
//             name="description"
//             rows={5}
//             value={form.description}
//             onChange={handleChange}
//             className="w-full border rounded-lg p-3"
//           />
//         </div>

//         {/* COMMUTE */}
//         <div>
//           <label className="block font-semibold mb-3">
//             Commute Times
//           </label>
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//             <input name="downtown" placeholder="Downtown (30 min)" onChange={handleChange} value={form.downtown} className="border p-3 rounded-lg" />
//             <input name="airport" placeholder="Airport (20 min)" onChange={handleChange} value={form.airport} className="border p-3 rounded-lg" />
//             <input name="mall" placeholder="Mall (10 min)" onChange={handleChange} value={form.mall} className="border p-3 rounded-lg" />
//           </div>
//         </div>

//         {/* KEY FEATURES */}
//         <div>
//           <label className="block font-semibold mb-1">
//             Key Features (comma separated)
//           </label>
//           <textarea
//             name="keyFeatures"
//             value={form.keyFeatures}
//             onChange={handleChange}
//             className="w-full border rounded-lg p-3"
//           />
//         </div>

//         {/* MARKET SNAPSHOT */}
//         <div>
//           <label className="block font-semibold mb-3">
//             Market Snapshot
//           </label>
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//             <input name="startingPrice" placeholder="Starting Price" onChange={handleChange} value={form.startingPrice} className="border p-3 rounded-lg" />
//             <input name="avgDaysOnMarket" placeholder="Avg Days on Market" onChange={handleChange} value={form.avgDaysOnMarket} className="border p-3 rounded-lg" />
//             <input name="propertyType" placeholder="Property Type" onChange={handleChange} value={form.propertyType} className="border p-3 rounded-lg" />
//           </div>
//         </div>

//         {/* RATINGS */}
//         <div>
//           <label className="block font-semibold mb-3">
//             Community Ratings
//           </label>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <input name="schools" placeholder="Schools (out of 10)" onChange={handleChange} value={form.schools} className="border p-3 rounded-lg" />
//             <input name="safety" placeholder="Safety (out of 10)" onChange={handleChange} value={form.safety} className="border p-3 rounded-lg" />
//           </div>
//         </div>

//         {/* SEO */}
//         <div>
//           <label className="block font-semibold mb-1">
//             SEO Title
//           </label>
//           <input
//             name="metaTitle"
//             onChange={handleChange}
//             value={form.metaTitle}
//             className="border p-3 rounded-lg w-full"
//           />
//         </div>

//         <div>
//           <label className="block font-semibold mb-1">
//             SEO Description
//           </label>
//           <textarea
//             name="metaDescription"
//             onChange={handleChange}
//             value={form.metaDescription}
//             className="border p-3 rounded-lg w-full"
//           />
//         </div>

//         <button className="px-6 py-3 bg-[#b8860b] text-white rounded-xl">
//           Save Community
//         </button>
//       </form>
//     </div>
//   );

// }