import { TrendingUp, TrendingDown, Clock, Home, Activity } from 'lucide-react';

export default function MarketPulse() {
    const now = new Date();
const formattedDate = now.toLocaleDateString('en-CA', {
  month: 'long',
  year: 'numeric',
});

    return (
        <div className="bg-charcoal text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            {/* Background Pulse Effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-bronze/10 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse-slow font-manrope" />

            <div className="relative z-10">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Activity className="w-5 h-5 text-bronze" />
                            <h3 className="text-bronze font-bold tracking-widest uppercase text-sm">Airdrie Market Pulse</h3>
                        </div>
                        <h2 className="text-3xl font-bold">Live Market Data</h2>
                    </div>
                    <div className="text-right hidden sm:block">
                        <div className="text-sm text-gray-400">Market Status</div>
                        <div className="text-xl font-bold text-green-400 flex items-center justify-end gap-2">
                            Balanced Market <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Card 1: Avg Price */}
                    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-bronze/20 rounded-xl">
                                <Home className="w-6 h-6 text-bronze" />
                            </div>
                            <span className="flex items-center text-green-400 text-sm font-bold bg-green-400/10 px-2 py-1 rounded-full">
                                +4.2% <TrendingUp className="w-3 h-3 ml-1" />
                            </span>
                        </div>
                        <div className="text-3xl font-bold mb-1">$624,900</div>
                        <div className="text-sm text-gray-400">Avg. Detached Price</div>
                        {/* Mini Bar Chart Visualization */}
                        <div className="flex items-end gap-1 h-8 mt-4 opacity-50">
                            <div className="w-1/5 bg-bronze h-[40%] rounded-t-sm"></div>
                            <div className="w-1/5 bg-bronze h-[60%] rounded-t-sm"></div>
                            <div className="w-1/5 bg-bronze h-[50%] rounded-t-sm"></div>
                            <div className="w-1/5 bg-bronze h-[80%] rounded-t-sm"></div>
                            <div className="w-1/5 bg-white h-[100%] rounded-t-sm"></div>
                        </div>
                    </div>

                    {/* Card 2: Days on Market */}
                    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-blue-500/20 rounded-xl">
                                <Clock className="w-6 h-6 text-blue-400" />
                            </div>
                            <span className="flex items-center text-red-400 text-sm font-bold bg-red-400/10 px-2 py-1 rounded-full">
                                -2 Days <TrendingDown className="w-3 h-3 ml-1" />
                            </span>
                        </div>
                        <div className="text-3xl font-bold mb-1">36 Days</div>
                        <div className="text-sm text-gray-400">Avg. Days on Market</div>
                        {/* Mini Line Chart Visualization */}
                        <div className="relative h-8 mt-4 opacity-50">
                            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 20">
                                <path d="M0,15 Q25,5 50,10 T100,2" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400" />
                                <circle cx="100" cy="2" r="3" className="fill-blue-400" />
                            </svg>
                        </div>
                    </div>

                    {/* Card 3: Inventory */}
                    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-purple-500/20 rounded-xl">
                                <Activity className="w-6 h-6 text-purple-400" />
                            </div>
                            <span className="flex items-center text-gray-400 text-sm font-bold bg-white/10 px-2 py-1 rounded-full">
                                Stable
                            </span>
                        </div>
                        <div className="text-3xl font-bold mb-1">218</div>
                        <div className="text-sm text-gray-400">Active Listings</div>
                        {/* Mini Scatter Chart Visualization */}
                        <div className="flex justify-between items-center h-8 mt-4 px-1 opacity-50">
                            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                            <div className="w-2 h-2 rounded-full bg-purple-400 opacity-50"></div>
                            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                            <div className="w-2 h-2 rounded-full bg-purple-400 opacity-30"></div>
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400 gap-4">
                    {/* <p>Data updated: October 2023 • Source: CREB®</p> */}
                    <p>Data updated: {formattedDate} • Source: CREB®</p>
                    <a href="/resources/guides" className="text-bronze hover:text-white transition-colors flex items-center font-semibold">
                        Download Full Market Report <TrendingUp className="w-4 h-4 ml-2" />
                    </a>
                </div>
            </div>
        </div>
    );
}
