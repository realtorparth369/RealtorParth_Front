/* ================= LOCAL TYPES (NO EXTERNAL DEPENDENCY) ================= */

interface Listing {
  features?: string[] | null;
  room_sizes?: Record<string, string | null | undefined> | null;
}

interface ListingSpecsProps {
  listing: Listing;
}

/* ================= HELPERS ================= */

// Convert imperial dimensions to metric (best-effort)
const convertToMetric = (imperial: string): string => {
  const parts = imperial.match(/(\d+(?:\.\d+)?)/g);
  if (!parts || parts.length < 2) return '';

  const widthFt = parseFloat(parts[0]);
  const lengthFt = parseFloat(parts[1]);

  if (isNaN(widthFt) || isNaN(lengthFt)) return '';

  const widthM = (widthFt * 0.3048).toFixed(1);
  const lengthM = (lengthFt * 0.3048).toFixed(1);

  return `${widthM}m x ${lengthM}m`;
};

/* ================= COMPONENT ================= */

export default function ListingSpecs({ listing }: ListingSpecsProps) {
  if (!listing) return null;

  /* ---------- CLEAN & VALIDATE DATA ---------- */

  const validFeatures =
    listing.features?.filter(
      f => typeof f === 'string' && f.trim().length > 0
    ) ?? [];

  const validRoomSizes =
    listing.room_sizes
      ? Object.entries(listing.room_sizes).filter(
          ([, size]) => typeof size === 'string' && size.trim().length > 0
        )
      : [];

  const hasBuildingDetails = validFeatures.length > 0;
  const hasRoomSizes = validRoomSizes.length > 0;

  // Nothing to show → render nothing
  if (!hasBuildingDetails && !hasRoomSizes) return null;

  /* ---------- RENDER ---------- */

  return (
    <div className="space-y-8">
      {/* ================= BUILDING DETAILS ================= */}
      {hasBuildingDetails && (
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">
            Building Details
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {validFeatures.map((feature, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-bronze" />
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= ROOM SIZES ================= */}
      {hasRoomSizes && (
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-charcoal-dark mb-6 border-b border-gray-100 pb-4">
            Room Sizes
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {validRoomSizes.map(([room, size]) => (
              <div key={room} className="flex flex-col">
                <span className="text-charcoal-light text-sm uppercase font-semibold mb-1">
                  {room.replace(/_/g, ' ')}
                </span>

                <span className="text-charcoal-dark font-bold text-lg">
                  {size}
                </span>

                {size && (
                  <span className="text-gray-500 text-sm">
                    {convertToMetric(size)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
