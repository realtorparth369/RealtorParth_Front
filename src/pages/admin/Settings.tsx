import { useState } from 'react';
import { Save, Globe, Code, Layout, User } from 'lucide-react';

export default function AdminSettings() {
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(false);

    const [settings, setSettings] = useState({
        // General
        siteName: 'The Real Estate Realist',
        contactEmail: 'hello@realtorparth.ca',
        phone: '',
        agentName: 'Parth Brahmbhatt',
        officeAddress: '',

        // SEO
        seoTitle: 'Airdrie Real Estate | Parth Brahmbhatt',
        seoDescription:
            'Data-driven real estate guidance for Airdrie, Alberta.',
        keywords:
            'Airdrie Real Estate, Homes for Sale Airdrie, Parth Brahmbhatt',
        ogImage: '',

        // Tracking
        gaId: '',
        gtmId: '',
        facebookPixel: '',
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setSettings({
            ...settings,
            [e.target.name]: e.target.value,
        });
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();

        setLoading(true);

        // TODO: Replace with your API call
        // await axios.put('/api/settings', settings);

        setTimeout(() => {
            setLoading(false);
            alert('Settings saved successfully!');
        }, 800);
    };

    const inputClass =
        'w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze focus:ring-2 focus:ring-bronze/10 outline-none transition-all';

    const textareaClass =
        'w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze focus:ring-2 focus:ring-bronze/10 outline-none transition-all resize-none';

    const labelClass =
        'block text-sm font-semibold text-gray-700 mb-2';

    return (
        <div className="max-w-4xl mx-auto space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-charcoal-dark">
                    Settings
                </h1>

                <p className="text-gray-500 mt-1">
                    Manage your website settings.
                </p>
            </div>

            {/* Settings Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Tabs */}
                <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">

                    <button
                        type="button"
                        onClick={() => setActiveTab('general')}
                        className={`px-6 py-4 font-medium text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                            activeTab === 'general'
                                ? 'text-bronze border-b-2 border-bronze bg-bronze/5'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Layout className="w-4 h-4" />
                        General
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('seo')}
                        className={`px-6 py-4 font-medium text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                            activeTab === 'seo'
                                ? 'text-bronze border-b-2 border-bronze bg-bronze/5'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Globe className="w-4 h-4" />
                        SEO
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('tracking')}
                        className={`px-6 py-4 font-medium text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                            activeTab === 'tracking'
                                ? 'text-bronze border-b-2 border-bronze bg-bronze/5'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Code className="w-4 h-4" />
                        Tracking
                    </button>

                </div>

                <form onSubmit={handleSave} className="p-8">

                    {/* ================= GENERAL ================= */}
                    {activeTab === 'general' && (
                        <div className="space-y-6 animate-fade-in">

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-bronze/10 text-bronze flex items-center justify-center">
                                    <User className="w-5 h-5" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-charcoal-dark">
                                        General Information
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Basic website and contact information.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Site Name
                                </label>

                                <input
                                    type="text"
                                    name="siteName"
                                    value={settings.siteName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="The Real Estate Realist"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                <div>
                                    <label className={labelClass}>
                                        Agent Name
                                    </label>

                                    <input
                                        type="text"
                                        name="agentName"
                                        value={settings.agentName}
                                        onChange={handleChange}
                                        className={inputClass}
                                        placeholder="Parth Brahmbhatt"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Phone
                                    </label>

                                    <input
                                        type="text"
                                        name="phone"
                                        value={settings.phone}
                                        onChange={handleChange}
                                        className={inputClass}
                                        placeholder="+1 403 000 0000"
                                    />
                                </div>

                            </div>

                            <div>
                                <label className={labelClass}>
                                    Contact Email
                                </label>

                                <input
                                    type="email"
                                    name="contactEmail"
                                    value={settings.contactEmail}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="hello@example.com"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Office Address
                                </label>

                                <textarea
                                    name="officeAddress"
                                    rows={3}
                                    value={settings.officeAddress}
                                    onChange={handleChange}
                                    className={textareaClass}
                                    placeholder="Enter your office address"
                                />
                            </div>

                        </div>
                    )}

                    {/* ================= SEO ================= */}
                    {activeTab === 'seo' && (
                        <div className="space-y-6 animate-fade-in">

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-bronze/10 text-bronze flex items-center justify-center">
                                    <Globe className="w-5 h-5" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-charcoal-dark">
                                        SEO Settings
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Control how your website appears in search engines.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    SEO Title
                                </label>

                                <input
                                    type="text"
                                    name="seoTitle"
                                    value={settings.seoTitle}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Airdrie Real Estate | Parth Brahmbhatt"
                                />

                                <p className="text-xs text-gray-400 mt-1">
                                    Keep it around 50–60 characters.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    SEO Description
                                </label>

                                <textarea
                                    name="seoDescription"
                                    rows={4}
                                    value={settings.seoDescription}
                                    onChange={handleChange}
                                    className={textareaClass}
                                    placeholder="Describe your website..."
                                />

                                <p className="text-xs text-gray-400 mt-1">
                                    Keep it around 150–160 characters.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Keywords
                                </label>

                                <textarea
                                    name="keywords"
                                    rows={3}
                                    value={settings.keywords}
                                    onChange={handleChange}
                                    className={textareaClass}
                                    placeholder="Airdrie Real Estate, Calgary Homes..."
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Social Share Image
                                </label>

                                <input
                                    type="text"
                                    name="ogImage"
                                    value={settings.ogImage}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="/images/social-share.jpg"
                                />

                                <p className="text-xs text-gray-400 mt-1">
                                    Image shown when your website is shared on Facebook, LinkedIn, etc.
                                </p>
                            </div>

                        </div>
                    )}

                    {/* ================= TRACKING ================= */}
                    {activeTab === 'tracking' && (
                        <div className="space-y-6 animate-fade-in">

                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-bronze/10 text-bronze flex items-center justify-center">
                                    <Code className="w-5 h-5" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-charcoal-dark">
                                        Tracking
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Connect your analytics and advertising tools.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Google Analytics ID
                                </label>

                                <input
                                    type="text"
                                    name="gaId"
                                    value={settings.gaId}
                                    onChange={handleChange}
                                    className={`${inputClass} font-mono text-sm`}
                                    placeholder="G-XXXXXXXXXX"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Google Tag Manager ID
                                </label>

                                <input
                                    type="text"
                                    name="gtmId"
                                    value={settings.gtmId}
                                    onChange={handleChange}
                                    className={`${inputClass} font-mono text-sm`}
                                    placeholder="GTM-XXXXXX"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Facebook Pixel ID
                                </label>

                                <input
                                    type="text"
                                    name="facebookPixel"
                                    value={settings.facebookPixel}
                                    onChange={handleChange}
                                    className={`${inputClass} font-mono text-sm`}
                                    placeholder="1234567890"
                                />
                            </div>

                            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                                <p className="text-sm text-gray-600">
                                    <strong className="text-gray-800">
                                        Tip:
                                    </strong>{' '}
                                    You only need to fill in the tracking IDs
                                    for the services you actually use.
                                </p>
                            </div>

                        </div>
                    )}

                    {/* Save */}
                    <div className="mt-8 pt-8 border-t border-gray-100 flex justify-end">

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-bronze text-white px-8 py-3 rounded-xl font-bold hover:bg-bronze-dark transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </>
                            )}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}























// import { useState } from 'react';
// import { Save, Globe, Code, Layout } from 'lucide-react';

// export default function AdminSettings() {
//     const [activeTab, setActiveTab] = useState('general');
//     const [loading, setLoading] = useState(false);

//     // Mock settings state
//     const [settings, setSettings] = useState({
//         siteName: 'The Real Estate Realist',
//         contactEmail: 'hello@realtorparth.ca',
//         seoTitle: 'Airdrie Real Estate | Parth Brahmbhatt',
//         seoDescription: 'Data-driven real estate guidance for Airdrie, Alberta.',
//         keywords: 'Airdrie Real Estate, Homes for Sale Airdrie, Parth Brahmbhatt',
//         gtmId: 'GTM-XXXXXX',
//         gaId: 'G-XXXXXXXX',
//         facebookPixel: ''
//     });

//     const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//         setSettings({ ...settings, [e.target.name]: e.target.value });
//     };

//     const handleSave = (e: React.FormEvent) => {
//         e.preventDefault();
//         setLoading(true);
//         // Simulate save
//         setTimeout(() => {
//             setLoading(false);
//             alert('Settings saved!');
//         }, 800);
//     };

//     return (
//         <div className="max-w-4xl mx-auto space-y-6">
//             <div>
//                 <h1 className="text-2xl font-bold text-charcoal-dark">System Settings</h1>
//                 <p className="text-gray-500">Manage site configuration, SEO, and tracking scripts.</p>
//             </div>

//             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
//                 <div className="flex border-b border-gray-100 overflow-x-auto no-scrollbar">
//                     <button
//                         onClick={() => setActiveTab('general')}
//                         className={`px-6 py-4 font-medium text-sm flex items-center gap-2 transition-colors ${activeTab === 'general' ? 'text-bronze border-b-2 border-bronze bg-bronze/5' : 'text-gray-600 hover:bg-gray-50'
//                             }`}
//                     >
//                         <Layout className="w-4 h-4" /> General
//                     </button>
//                     <button
//                         onClick={() => setActiveTab('seo')}
//                         className={`px-6 py-4 font-medium text-sm flex items-center gap-2 transition-colors ${activeTab === 'seo' ? 'text-bronze border-b-2 border-bronze bg-bronze/5' : 'text-gray-600 hover:bg-gray-50'
//                             }`}
//                     >
//                         <Globe className="w-4 h-4" /> SEO & Meta
//                     </button>
//                     <button
//                         onClick={() => setActiveTab('scripts')}
//                         className={`px-6 py-4 font-medium text-sm flex items-center gap-2 transition-colors ${activeTab === 'scripts' ? 'text-bronze border-b-2 border-bronze bg-bronze/5' : 'text-gray-600 hover:bg-gray-50'
//                             }`}
//                     >
//                         <Code className="w-4 h-4" /> Scripts & Integrations
//                     </button>
//                 </div>

//                 <form onSubmit={handleSave} className="p-8">
//                     {activeTab === 'general' && (
//                         <div className="space-y-6 animate-fade-in">
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Site Name</label>
//                                 <input
//                                     type="text"
//                                     name="siteName"
//                                     value={settings.siteName}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none"
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Contact Email</label>
//                                 <input
//                                     type="email"
//                                     name="contactEmail"
//                                     value={settings.contactEmail}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none"
//                                 />
//                             </div>
//                         </div>
//                     )}

//                     {activeTab === 'seo' && (
//                         <div className="space-y-6 animate-fade-in">
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Default SEO Title</label>
//                                 <input
//                                     type="text"
//                                     name="seoTitle"
//                                     value={settings.seoTitle}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none"
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Default Description</label>
//                                 <textarea
//                                     name="seoDescription"
//                                     rows={3}
//                                     value={settings.seoDescription}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none"
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Global Keywords</label>
//                                 <textarea
//                                     name="keywords"
//                                     rows={3}
//                                     value={settings.keywords}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none"
//                                     placeholder="Comma separated keywords..."
//                                 />
//                             </div>
//                         </div>
//                     )}

//                     {activeTab === 'scripts' && (
//                         <div className="space-y-6 animate-fade-in">
//                             <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 text-sm text-yellow-800 mb-6">
//                                 <strong>Note:</strong> Changes to script IDs will require a page reload to take effect.
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Google Tag Manager ID (GTM)</label>
//                                 <input
//                                     type="text"
//                                     name="gtmId"
//                                     value={settings.gtmId}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none font-mono text-sm"
//                                     placeholder="GTM-XXXXXX"
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Google Analytics 4 ID</label>
//                                 <input
//                                     type="text"
//                                     name="gaId"
//                                     value={settings.gaId}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none font-mono text-sm"
//                                     placeholder="G-XXXXXXXX"
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-bold text-gray-700 mb-2">Facebook Pixel ID</label>
//                                 <input
//                                     type="text"
//                                     name="facebookPixel"
//                                     value={settings.facebookPixel}
//                                     onChange={handleChange}
//                                     className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-bronze outline-none font-mono text-sm"
//                                     placeholder="1234567890"
//                                 />
//                             </div>
//                         </div>
//                     )}

//                     <div className="mt-8 pt-8 border-t border-gray-100 flex justify-end">
//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="bg-bronze text-white px-8 py-3 rounded-xl font-bold hover:bg-bronze-dark transition-all flex items-center gap-2"
//                         >
//                             {loading ? 'Saving...' : (
//                                 <>
//                                     <Save className="w-5 h-5" /> Save Changes
//                                 </>
//                             )}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }
