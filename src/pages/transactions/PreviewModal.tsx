interface PreviewModalProps {
    image: string | null;
    onClose: () => void;
}

export default function PreviewModal({
    image,
    onClose,
}: PreviewModalProps) {
    if (!image) return null;

    return (
        <div className="fixed inset-0 z-[1000] bg-black/90 flex items-center justify-center p-4">
            <button
                onClick={onClose}
                className="absolute top-5 right-5 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white text-2xl flex items-center justify-center"
            >
                ✕
            </button>

            <img
                src={image}
                alt="Preview"
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl bg-white"
            />
        </div>
    );
}