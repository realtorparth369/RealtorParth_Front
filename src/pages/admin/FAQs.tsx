import React, { useState, useEffect, FormEvent } from 'react';
import { Search, Plus, Edit2, Trash2, MessageCircleQuestion } from 'lucide-react';

interface FAQ {
  _id: string;
  category: string;
  question: string;
  answer: string;
  createdAt: string;
  updatedAt: string;
}

type FAQFormState = {
  _id?: string;
  category: string;
  question: string;
  answer: string;
};

const API_URL: string = 'https://realtorparth.ca';

const AdminFAQs: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentFaq, setCurrentFaq] = useState<FAQFormState>({
    category: 'General',
    question: '',
    answer: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /* ================= FETCH FAQs ================= */
  useEffect(() => {
    void fetchFAQs();
  }, []);

  const fetchFAQs = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response: Response = await fetch(`${API_URL}/api/faqs`);

      if (!response.ok) {
        throw new Error('Failed to fetch FAQs');
      }

      const data: FAQ[] = await response.json();
      setFaqs(data);
    } catch (err: unknown) {
      setError('Unable to load FAQs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id: string): Promise<void> => {
    const confirmed: boolean = window.confirm(
      'Are you sure you want to delete this FAQ?'
    );

    if (!confirmed) return;

    try {
      const response: Response = await fetch(
        `${API_URL}/api/faqs/${id}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        throw new Error('Delete failed');
      }

      await fetchFAQs();
    } catch (err: unknown) {
      console.error(err);
      alert('Failed to delete FAQ');
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (faq: FAQ): void => {
    setCurrentFaq({
      _id: faq._id,
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
    });
    setIsEditing(true);
  };

  const handleAddNew = (): void => {
    setCurrentFaq({
      category: 'General',
      question: '',
      answer: '',
    });
    setIsEditing(true);
  };

  /* ================= SAVE ================= */
  const handleSave = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    if (!currentFaq.question.trim() || !currentFaq.answer.trim()) {
      alert('Question and Answer are required');
      return;
    }

    try {
      const method: 'POST' | 'PUT' = currentFaq._id ? 'PUT' : 'POST';
      const endpoint: string = currentFaq._id
        ? `${API_URL}/api/faqs/${currentFaq._id}`
        : `${API_URL}/api/faqs`;

      const response: Response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(currentFaq),
      });

      if (!response.ok) {
        throw new Error('Save failed');
      }

      setIsEditing(false);
      setCurrentFaq({
        category: 'General',
        question: '',
        answer: '',
      });

      await fetchFAQs();
    } catch (err: unknown) {
      console.error(err);
      alert('Failed to save FAQ');
    }
  };

  /* ================= FILTER ================= */
  const filteredFaqs: FAQ[] = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  /* ================= EDIT VIEW ================= */
  if (isEditing) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-dark leading-tight">
            {currentFaq._id ? "Edit FAQ" : "New FAQ"}
          </h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6 md:p-8">
          <form onSubmit={handleSave} className="space-y-5 sm:space-y-6">

            {/* CATEGORY */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>

              <input
                type="text"
                required
                className="w-full text-sm sm:text-base px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                value={currentFaq.category}
                onChange={(e) =>
                  setCurrentFaq({
                    ...currentFaq,
                    category: e.target.value,
                  })
                }
              />
            </div>

            {/* QUESTION */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Question
              </label>

              <input
                type="text"
                required
                className="w-full text-sm sm:text-base px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                value={currentFaq.question}
                onChange={(e) =>
                  setCurrentFaq({
                    ...currentFaq,
                    question: e.target.value,
                  })
                }
              />
            </div>

            {/* ANSWER */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Answer
              </label>

              <textarea
                required
                rows={6}
                className="w-full text-sm sm:text-base px-4 py-3 rounded-xl border border-gray-300 focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-none"
                value={currentFaq.answer}
                onChange={(e) =>
                  setCurrentFaq({
                    ...currentFaq,
                    answer: e.target.value,
                  })
                }
              />
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2 sm:pt-4">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors text-sm sm:text-base"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-charcoal-dark text-white rounded-xl hover:bg-bronze transition-colors text-sm sm:text-base"
              >
                Save Question
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  /* ================= TABLE VIEW ================= */
  return (
    <div className="space-y-5 sm:space-y-6 px-4 sm:px-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-charcoal-dark leading-tight">
            FAQ Management
          </h1>

          <p className="text-sm sm:text-base text-gray-500 mt-1">
            Manage common questions and boost SEO visibility
          </p>
        </div>

        <button
          onClick={handleAddNew}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-bronze text-white rounded-xl hover:bg-bronze-dark transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Add Question
        </button>
      </div>

      {/* SEARCH */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

          <input
            type="text"
            placeholder="Search questions..."
            className="w-full pl-10 pr-4 py-3 text-sm sm:text-base rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE / MOBILE CARDS */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading FAQs...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-500">
            {error}
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">

                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Question
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-48">
                      Category
                    </th>

                    <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-32 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredFaqs.map((faq: FAQ) => (
                    <tr
                      key={faq._id}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-start gap-3">

                          <div className="p-2 bg-bronze/10 rounded-lg text-bronze mt-1 flex-shrink-0">
                            <MessageCircleQuestion className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-charcoal-dark mb-1 break-words">
                              {faq.question}
                            </p>

                            <p className="text-sm text-gray-500 line-clamp-2 break-words">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 break-words">
                          {faq.category}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">

                          <button
                            onClick={() => handleEdit(faq)}
                            className="p-2 text-gray-400 hover:text-bronze hover:bg-bronze/10 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(faq._id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}

                  {filteredFaqs.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-12 text-center text-gray-500"
                      >
                        No questions found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* MOBILE + TABLET CARDS */}
            <div className="lg:hidden divide-y divide-gray-100">
              {filteredFaqs.map((faq: FAQ) => (
                <div
                  key={faq._id}
                  className="p-4 sm:p-5 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-start gap-3">

                    <div className="p-2 bg-bronze/10 rounded-lg text-bronze flex-shrink-0 mt-1">
                      <MessageCircleQuestion className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">

                      <div className="flex flex-col gap-3">

                        <div>
                          <p className="font-semibold text-charcoal-dark text-sm sm:text-base break-words">
                            {faq.question}
                          </p>

                          <p className="text-sm text-gray-500 mt-1 break-words line-clamp-3">
                            {faq.answer}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">

                          <span className="inline-flex w-fit px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            {faq.category}
                          </span>

                          <div className="flex items-center gap-2">

                            <button
                              onClick={() => handleEdit(faq)}
                              className="p-2 text-gray-400 hover:text-bronze hover:bg-bronze/10 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(faq._id)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              ))}

              {filteredFaqs.length === 0 && (
                <div className="px-6 py-12 text-center text-gray-500">
                  No questions found matching your search.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminFAQs;
