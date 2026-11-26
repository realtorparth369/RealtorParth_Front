import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Home,
  Bed,
  Bath,
  DollarSign,
  Building2,
  Ruler,
  Info,
} from "lucide-react";

/* ================= TYPES ================= */

interface Media {
  MediaURL: string;
  LongDescription?: string;
}

interface Room {
  RoomType: string;
  RoomLevel?: string;
  RoomDimensions?: string;
}

export interface Property {
  ListingKey: string;
  UnparsedAddress: string;
  City: string;
  StateOrProvince?: string;
  ListPrice: number;
  PropertySubType: string;

  BedroomsTotal?: number;
  BathroomsTotalInteger?: number;
  PublicRemarks?: string;

  Media?: Media[];
  Latitude?: number;
  Longitude?: number;
  Rooms?: Room[];

  TaxAnnualAmount?: number;
  YearBuilt?: number;
  Stories?: number;

  LotSizeArea?: number;
  LotSizeUnits?: string;
  LotSizeDimensions?: string;
  LotFeatures?: string[];

  Fencing?: string[];
  PoolFeatures?: string[];
  View?: string[];

  Heating?: string[];
  Cooling?: string[];
  FireplaceFeatures?: string[];
  Roof?: string[];
  ConstructionMaterials?: string[];
  Flooring?: string[];

  WaterSource?: string[];
  Sewer?: string[];
  Utilities?: string[];

  ZoningDescription?: string;
  CommonInterest?: string;
  AssociationFee?: number;
  AssociationFeeFrequency?: string;
  AssociationFeeIncludes?: string[];
  TaxYear?: number;
}

interface PropertyModalProps {
  property: Property | null;
  onClose: () => void;
}

/* ================= COMPONENT ================= */

const PropertyModal: React.FC<PropertyModalProps> = ({ property, onClose }) => {
  const [current, setCurrent] = useState(0);

  if (!property) return null;

  const images = property.Media ?? [];

  const formatList = (arr?: string[]) =>
    Array.isArray(arr) && arr.length > 0 ? arr.join(", ") : "N/A";

  const renderDetail = (label: string, value?: any) => {
    if (value === undefined || value === null || value === "") return null;

    return (
      <div className="flex justify-between gap-4 py-2 border-b border-gray-800 last:border-none">
        <span className="text-gray-400 text-sm">{label}</span>
        <span className="text-gray-200 text-sm font-medium text-right max-w-[60%] break-words">
          {Array.isArray(value) ? formatList(value) : String(value)}
        </span>
      </div>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-6xl max-h-[90vh] bg-gradient-to-b from-gray-900 via-gray-950 to-black rounded-3xl border border-cyan-500/20 shadow-[0_0_40px_rgba(0,255,255,0.15)] overflow-hidden flex flex-col text-gray-100"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-black/40 backdrop-blur sticky top-0 z-10">
            <h2 className="text-lg font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Property Details
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* CONTENT */}
          <div className="overflow-y-auto p-6 space-y-10 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">

            {/* IMAGE CAROUSEL */}
            <div className="relative w-full h-[360px] rounded-2xl overflow-hidden group">
              {images.length > 0 ? (
                <motion.img
                  key={current}
                  src={images[current].MediaURL}
                  alt="Property"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-500">
                  No Images Available
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrent((prev) => (prev - 1 + images.length) % images.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    onClick={() =>
                      setCurrent((prev) => (prev + 1) % images.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            {/* BASIC INFO */}
            <div>
              <h3 className="text-2xl font-extrabold text-cyan-400">
                {property.UnparsedAddress}
              </h3>
              <p className="flex items-center gap-2 text-gray-400 mt-1">
                <MapPin className="w-4 h-4 text-cyan-400" />
                {property.City}
                {property.StateOrProvince && `, ${property.StateOrProvince}`}
              </p>
              <p className="text-green-400 font-bold text-xl mt-3">
                ${property.ListPrice.toLocaleString()}
              </p>
              <p className="text-gray-400">{property.PropertySubType}</p>
            </div>

            {/* QUICK STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Stat icon={<Home />} value={property.PropertySubType} />
              <Stat icon={<Bed />} value={`${property.BedroomsTotal ?? "N/A"} Beds`} />
              <Stat icon={<Bath />} value={`${property.BathroomsTotalInteger ?? "N/A"} Baths`} />
              <Stat
                icon={<DollarSign />}
                value={`Tax: $${property.TaxAnnualAmount ?? "N/A"}`}
              />
            </div>

            {/* DESCRIPTION */}
            {property.PublicRemarks && (
              <div className="bg-gray-900/60 p-6 rounded-2xl border border-gray-800">
                <h4 className="text-lg font-semibold text-cyan-400 mb-2">
                  Description
                </h4>
                <p className="text-gray-300 leading-relaxed">
                  {property.PublicRemarks}
                </p>
              </div>
            )}

            {/* DETAIL SECTIONS */}
            <div className="grid md:grid-cols-2 gap-6">
              <Section title="Financial & Legal" icon={<DollarSign />}>
                {renderDetail("List Price", property.ListPrice)}
                {renderDetail("Association Fee", property.AssociationFee)}
                {renderDetail("Tax Annual", property.TaxAnnualAmount)}
                {renderDetail("Tax Year", property.TaxYear)}
                {renderDetail("Zoning", property.ZoningDescription)}
              </Section>

              <Section title="Building Details" icon={<Building2 />}>
                {renderDetail("Year Built", property.YearBuilt)}
                {renderDetail("Stories", property.Stories)}
                {renderDetail("Heating", property.Heating)}
                {renderDetail("Cooling", property.Cooling)}
              </Section>

              <Section title="Lot & Exterior" icon={<Ruler />}>
                {renderDetail("Lot Size", property.LotSizeArea)}
                {renderDetail("Lot Features", property.LotFeatures)}
                {renderDetail("Pool", property.PoolFeatures)}
                {renderDetail("View", property.View)}
              </Section>

              <Section title="Utilities" icon={<Info />}>
                {renderDetail("Water Source", property.WaterSource)}
                {renderDetail("Sewer", property.Sewer)}
                {renderDetail("Utilities", property.Utilities)}
              </Section>
            </div>

            {/* ROOMS */}
            {property.Rooms && property.Rooms.length > 0 && (
              <div className="bg-gray-900/60 p-6 rounded-2xl border border-gray-800">
                <h4 className="text-lg font-semibold text-cyan-400 mb-4">
                  Rooms
                </h4>
                <table className="w-full text-sm">
                  <thead className="text-gray-400 border-b border-gray-700">
                    <tr>
                      <th className="py-2 text-left">Type</th>
                      <th className="py-2 text-left">Level</th>
                      <th className="py-2 text-left">Dimensions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {property.Rooms.map((r, i) => (
                      <tr key={i} className="border-b border-gray-800">
                        <td className="py-2">{r.RoomType}</td>
                        <td className="py-2">{r.RoomLevel ?? "-"}</td>
                        <td className="py-2">{r.RoomDimensions ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* MAP */}
            {property.Latitude && property.Longitude && (
              <div>
                <h4 className="text-lg font-semibold text-cyan-400 mb-2">
                  Location Map
                </h4>
                <iframe
                  className="w-full h-[320px] rounded-2xl border border-gray-700"
                  loading="lazy"
                  src={`https://www.google.com/maps?q=${property.Latitude},${property.Longitude}&output=embed`}
                />
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ================= SMALL UI HELPERS ================= */

const Stat = ({ icon, value }: { icon: React.ReactNode; value: string }) => (
  <div className="bg-gray-800/60 p-4 rounded-xl flex items-center gap-3">
    <span className="text-cyan-400">{icon}</span>
    <span>{value}</span>
  </div>
);

const Section = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="bg-gray-900/60 p-6 rounded-2xl border border-gray-800">
    <h4 className="text-blue-400 font-semibold mb-4 flex items-center gap-2">
      {icon} {title}
    </h4>
    {children}
  </div>
);

export default PropertyModal;
