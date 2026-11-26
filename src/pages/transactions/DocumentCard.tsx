interface DocumentCardProps {
    title: string;
    image?: string;
    emptyText: string;
    onPreview: (image: string) => void;
}

export default function DocumentCard({
    title,
    image,
    emptyText,
    onPreview,
}: DocumentCardProps) {
    return (
        <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-gray-800">{title}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Uploaded document preview
                    </p>
                </div>

                {image && (
                    <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                        Uploaded
                    </span>
                )}
            </div>

            <div className="p-5">
                {image ? (
                    <div className="space-y-4">
                        <div
                            className="w-full h-[320px] sm:h-[420px] rounded-2xl border border-gray-200 overflow-hidden bg-white cursor-pointer"
                            onClick={() => onPreview(image)}
                        >
                            <img
                                src={image}
                                alt={title}
                                className="w-full h-full object-cover"
                            />
                        </div>

                        {/* Open Full Image Button */}
                        <button
                            onClick={() => onPreview(image)}
                            className="w-full bg-bronze hover:bg-bronze-dark text-white font-semibold py-3 rounded-2xl transition-all"
                        >
                            Open Full Image
                        </button>
                    </div>
                ) : (
                    <div className="h-[320px] rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center px-6">
                        <p className="text-lg font-semibold text-gray-500">
                            No {title} Uploaded
                        </p>

                        <p className="text-sm text-gray-400 mt-2">
                            {emptyText}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}