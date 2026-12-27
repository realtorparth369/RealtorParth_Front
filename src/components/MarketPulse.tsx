import { Link } from 'react-router-dom';
import { Home, Activity } from 'lucide-react';

export default function MarketPulse() {
  return (
    <div className="bg-charcoal text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-bronze/10 rounded-full blur-3xl -mr-32 -mt-32" />

      <div className="relative z-10">
        <div className="flex justify-between items-end mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-bronze" />
              <h3 className="text-bronze font-bold tracking-widest uppercase text-sm">Airdrie CREB® snapshot</h3>
            </div>
            <h2 className="text-3xl font-bold">Dated market figures</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="p-3 bg-bronze/20 rounded-xl w-fit mb-4">
              <Home className="w-6 h-6 text-bronze" />
            </div>
            <div className="text-3xl font-bold mb-1">$492,900</div>
            <div className="text-sm text-gray-400">CREB® November 2026 Airdrie residential benchmark</div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="p-3 bg-bronze/20 rounded-xl w-fit mb-4">
              <Home className="w-6 h-6 text-bronze" />
            </div>
            <div className="text-3xl font-bold mb-1">$587,300</div>
            <div className="text-sm text-gray-400">CREB® October 2026 Airdrie detached benchmark</div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="p-3 bg-bronze/20 rounded-xl w-fit mb-4">
              <Activity className="w-6 h-6 text-bronze" />
            </div>
            <div className="text-3xl font-bold mb-1">461</div>
            <div className="text-sm text-gray-400">CREB® October 2026 Airdrie inventory</div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400 gap-4">
          <p>
            CREB® reported an Airdrie residential benchmark of $502,500 in October 2026. Benchmark prices describe a typical home, not a valuation of a specific address. Ask for a current CREB® snapshot before you rely on any figure.
          </p>
          <Link to="/airdrie-realtor" className="text-bronze hover:text-white transition-colors font-semibold shrink-0">
            Airdrie realtor page
          </Link>
        </div>
      </div>
    </div>
  );
}
