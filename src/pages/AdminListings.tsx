import { useCallback, useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Edit2, Trash2, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import PropertyModal from './admin/PropertyModal';


interface Listing {
  ListingKey: string;
  UnparsedAddress: string;
  City: string;
  StateOrProvince?: string;
  ListPrice: number;
  PropertySubType: string;
  Media?: { MediaURL: string }[];
  isSelected?: boolean;
}

export default function AdminListings() {
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  /* ================= ADMIN CHECK ================= */
  useEffect(() => {
    const adminEmail = localStorage.getItem('adminEmail');
    if (!adminEmail) {
      window.location.href = '/login';
    }
  }, []);

  /* ================= STATE ================= */
  const [listings, setListings] = useState<Listing[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [qrOpen, setQrOpen] = useState(false);
  const [qrListing, setQrListing] = useState<Listing | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [activeProperty, setActiveProperty] = useState<Listing | null>(null);


  /* ================= CONFIG ================= */
  const API_URL = 'https://realtorparth.ca';
  const officeKey = '282923';

  /* ================= TOAST ================= */
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  /* ================= FETCH ================= */
  const fetchListings = useCallback(async () => {
    try {
      const res = await axios.get(
        `${API_URL}/api/properties/office/admin/${officeKey}`
      );

      const props: Listing[] = Array.isArray(res.data?.properties)
        ? res.data.properties
        : [];
      setListings(props);

      const preSelected = props
        .filter((p) => p.isSelected)
        .map((p) => p.ListingKey);

      setSelected(preSelected);
    } catch {
      showToast('❌ Failed to load listings', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  /* ================= SELECTION ================= */
  const toggleSelect = (key: string) => {
    setSelected((prev) =>
      prev.includes(key)
        ? prev.filter((x) => x !== key)
        : [...prev, key]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelected(checked ? listings.map((l) => l.ListingKey) : []);
  };

  const handleSaveSelected = async () => {
    try {
      await axios.post(`${API_URL}/api/properties/save-selected`, { selected });
      showToast('✅ Saved selected properties', 'success');
    } catch {
      showToast('❌ Failed to save selection', 'error');
    }
  };

  /* ================= ACTIONS ================= */
  /* ================= QR ================= */
  const openQr = (listing: Listing) => {
    setQrListing(listing);
    setQrOpen(true);
  };

  const handleDownloadQR = () => {
    if (!qrCanvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${qrListing?.ListingKey}.png`;
    link.href = qrCanvasRef.current.toDataURL();
    link.click();
  };

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-gray-50 rounded-xl shadow">
      {/* HEADER */}
      {/* <header className="bg-white border-b border-gray-100 sticky top-0 z-50 rounded-xl shadow-sm"> */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20 rounded-xl shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-charcoal-dark">
              Admin Portal
            </h1>
            <p className="text-sm text-gray-500">
              {localStorage.getItem('adminEmail')}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h2 className="text-3xl font-bold text-charcoal-dark">
            Manage Listings
          </h2>

          {/* <button
            onClick={() =>
              showToast('ℹ️ MLS listings are auto-managed', 'error')
            }
            // className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-[#b8860b] text-white rounded-lg hover:bg-amber-700"
          >
            <Plus className="w-4 h-4" />
            New Listing
          </button> */}
        </div>

        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : (
          <>
            {/* ======================= */}
            {/* MOBILE & TABLET CARDS */}
            {/* ======================= */}
            <div className="space-y-4 md:hidden">
              {listings.map((l) => (
                <div
                  key={l.ListingKey}
                  onClick={() => setActiveProperty(l)}
                  className={`bg-white border border-gray-100 rounded-xl p-4 shadow-sm cursor-pointer transition ${selected.includes(l.ListingKey)
                    ? 'ring-2 ring-amber-500'
                    : ''
                    }`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(l.ListingKey)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleSelect(l.ListingKey)}
                        className="mt-1 accent-amber-500"
                      />

                      <div>
                        <h3 className="text-charcoal-dark font-semibold text-sm sm:text-base">
                          {l.UnparsedAddress}
                        </h3>
                        <p className="text-gray-500 text-sm">
                          {l.City}
                        </p>
                        <p className="text-green-600 font-bold mt-1">
                          ${l.ListPrice?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openQr(l);
                      }}
                      // className="bg-amber-600 hover:bg-amber-700 px-3 py-2 text-white rounded-lg"
                      className="bg-[#b8860b] hover:bg-amber-700 px-3 py-2 text-white rounded-lg"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        showToast('Edit disabled for MLS', 'error');
                      }}
                      className="bg-blue-600 px-3 py-2 text-white rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        showToast('Delete disabled for MLS', 'error');
                      }}
                      className="bg-red-600 px-3 py-2 text-white rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ======================= */}
            {/* DESKTOP TABLE */}
            {/* ======================= */}
            <div className="hidden md:block overflow-x-auto bg-white rounded-lg border border-gray-100 shadow-sm">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={
                          selected.length === listings.length &&
                          listings.length > 0
                        }
                        onChange={(e) =>
                          handleSelectAll(e.target.checked)
                        }
                        className="accent-amber-500"
                      />
                    </th>
                    <th className="p-3 text-charcoal-dark text-left font-semibold">
                      Address
                    </th>
                    <th className="p-3 text-charcoal-dark text-left font-semibold">
                      City
                    </th>
                    <th className="p-3 text-charcoal-dark text-left font-semibold">
                      Price
                    </th>
                    <th className="p-3 text-charcoal-dark text-left font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {listings.map((l) => (
                    <tr
                      key={l.ListingKey}
                      onClick={() => setActiveProperty(l)}
                      className={`border-t border-gray-100 hover:bg-gray-50 cursor-pointer ${selected.includes(l.ListingKey)
                        ? 'bg-amber-50'
                        : ''
                        }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={selected.includes(l.ListingKey)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() =>
                            toggleSelect(l.ListingKey)
                          }
                          className="accent-amber-500"
                        />
                      </td>

                      <td className="p-3 text-gray-700">
                        {l.UnparsedAddress}
                      </td>

                      <td className="p-3 text-gray-600">
                        {l.City}
                      </td>

                      <td className="p-3 text-green-600 font-semibold">
                        ${l.ListPrice?.toLocaleString()}
                      </td>

                      <td className="p-3 flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openQr(l);
                          }}
                          className="bg-amber-600 hover:bg-amber-700 px-3 py-1 text-white rounded"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>

                        {/* <button
                          onClick={(e) => {
                            e.stopPropagation();
                            showToast('Edit disabled for MLS', 'error');
                          }}
                          className="bg-blue-600 px-3 py-1 text-white rounded"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            showToast('Delete disabled for MLS', 'error');
                          }}
                          className="bg-red-600 px-3 py-1 text-white rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button> */}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="mt-8 flex justify-center">
          <button
            onClick={handleSaveSelected}
            disabled={selected.length === 0}
            className={`px-8 py-3 rounded-xl font-semibold text-white ${selected.length === 0
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-amber-600 hover:bg-amber-700'
              }`}
          >
            Save {selected.length} Selected
          </button>
        </div>
      </main>

      {/* ================= QR MODAL (UNCHANGED DESIGN) ================= */}
      <AnimatePresence>
        {qrOpen && qrListing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999] p-3"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl border border-gray-100 shadow-xl max-w-[480px] w-full overflow-hidden"
            >
              {/* IMAGE HEADER */}
              <div className="relative">
                <img
                  src={
                    qrListing.Media?.[0]?.MediaURL ||
                    'https://via.placeholder.com/900x500'
                  }
                  className="w-full h-48 object-cover"
                />
                <h2 className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur px-4 py-1 rounded-full text-charcoal-dark font-semibold shadow-sm">
                  {qrListing.UnparsedAddress}
                </h2>
              </div>

              {/* CONTENT */}
              <div className="p-6 text-center">
                <div className="flex justify-center items-center my-6">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 shadow-inner">
                    <QRCodeCanvas
                      ref={qrCanvasRef}
                      value={`${window.location.origin}/property-qr/${qrListing.ListingKey}`}
                      size={180}
                      bgColor="#0a0a0a"
                      fgColor="#D97706"
                    />
                  </div>
                </div>

                <p className="text-gray-600 mt-4">
                  {qrListing.City}, {qrListing.StateOrProvince}
                </p>

                <p className="text-gray-500">
                  {qrListing.PropertySubType}
                </p>

                <p className="text-green-600 font-bold text-xl">
                  ${qrListing.ListPrice?.toLocaleString()}
                </p>

                {/* BUTTONS */}
                <div className="flex justify-center gap-4 mt-6">
                  <button
                    onClick={handleDownloadQR}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg"
                  >
                    Download QR
                  </button>

                  <button
                    onClick={() => setQrOpen(false)}
                    className="px-6 py-2 bg-slate-700 text-white rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* ================= TOAST (UNCHANGED) ================= */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg text-white font-semibold z-50 ${toast.type === 'success'
              ? 'bg-green-600'
              : 'bg-red-600'
              }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <PropertyModal
        property={activeProperty}
        onClose={() => setActiveProperty(null)}
      />
    </div>
  );
}
