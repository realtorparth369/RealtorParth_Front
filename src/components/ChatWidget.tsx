import { useState, lazy, Suspense } from 'react';
import { MessageCircle, X } from 'lucide-react';

const ChatInterface = lazy(() => import('./ChatInterface'));

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chat-fab fixed bottom-6 right-6 z-50 w-14 h-14 bg-bronze text-[#111827] rounded-full shadow-lg hover:bg-bronze-light flex items-center justify-center hover:scale-110 transition-all"
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] glass-card rounded-2xl shadow-2xl flex flex-col h-[500px] max-h-[80vh] overflow-hidden border border-white/20">
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-bronze to-bronze-dark text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-sm">
                  <span className="font-bold text-lg">P</span>
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-bronze rounded-full"></div>
              </div>
              <div>
                <h3 className="font-bold text-sm">Parth Brahmbhatt, REALTOR®</h3>
                <p className="text-xs text-white/80">Diamond Realty & Associates Ltd.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/10 p-1.5 rounded-full transition-colors"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center bg-white/90">
                <p className="text-charcoal-light text-sm">Loading chat...</p>
              </div>
            }
          >
            <div className="flex-1 bg-white/90 backdrop-blur-md">
              <ChatInterface />
            </div>
          </Suspense>
        </div>
      )}
    </>
  );
}
