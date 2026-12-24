import { Head, Link, router } from '@inertiajs/react';
import { BadgeCheck, MapPin, Search } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '@/layouts/PublicLayout';

interface ListingItem {
    id: number;
    slug: string;
    company_name: string;
    category: string;
    city: string;
    state: string;
    description: string;
    tier: string;
    is_sponsored: boolean;
    is_verified_active: boolean;
    verified_scope: string | null;
}

const DIRECTORY_CATEGORIES = [
    { value: 'pcd_franchise', label: 'PCD Franchise' },
    { value: 'third_party_mfg', label: 'Third-Party Manufacturing' },
    { value: 'distributor', label: 'Distributor' },
    { value: 'service_supplier', label: 'Service Supplier' },
];

export default function Directory({
    listings,
    filters,
}: {
    listings: ListingItem[];
    filters: { category: string; q: string };
}) {
    const [q, setQ] = useState(filters.q ?? '');

    return (
        <PublicLayout>
            <Head title="HCM Connect — Verified Pharma & Healthcare Directory" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
                    <div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                            <Link href="/" className="hover:text-[#0F8B6D]">Home</Link> &rsaquo; Directory
                        </div>
                        <h1 className="text-3xl font-bold text-[#0D2B24]">HCM Connect Directory</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {listings.length} approved B2B pharma &amp; healthcare company profile{listings.length === 1 ? '' : 's'}
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/directory', { q, category: filters.category });
                        }}
                        className="flex items-center bg-white border border-slate-200 rounded-xl px-3 py-1.5 w-full sm:w-80"
                    >
                        <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search company or city..."
                            className="flex-1 text-sm bg-transparent outline-none"
                        />
                        <button type="submit" className="text-xs font-semibold text-[#0F8B6D] ml-2">Go</button>
                    </form>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-sm text-[#0D2B24]">Business Type</h2>
                            {filters.category && (
                                <Link href="/directory" className="text-xs text-[#0F8B6D] hover:underline">Clear</Link>
                            )}
                        </div>
                        <div className="space-y-2 text-sm">
                            <Link
                                href="/directory"
                                className={`block px-3 py-2 rounded-lg transition ${
                                    !filters.category ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                All Suppliers
                            </Link>
                            {DIRECTORY_CATEGORIES.map((c) => (
                                <Link
                                    key={c.value}
                                    href={`/directory?category=${c.value}`}
                                    className={`block px-3 py-2 rounded-lg transition ${
                                        filters.category === c.value ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {c.label}
                                </Link>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-2">
                            <p>Want to list your pharma company?</p>
                            <Link href="/account" className="block text-center py-2 rounded-lg bg-[#0F8B6D] text-white font-semibold">
                                Apply for Listing
                            </Link>
                        </div>
                    </aside>

                    <div className="lg:col-span-9 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {listings.length === 0 ? (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                                No approved listings match your search.
                            </div>
                        ) : listings.map((l) => (
                            <div key={l.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-[#0F8B6D] transition">
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                                            {l.category.replace(/_/g, ' ')}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {l.is_sponsored && (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                                    Sponsored
                                                </span>
                                            )}
                                            {l.is_verified_active && (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#E8F6F2] text-[#0F8B6D]">
                                                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-base text-[#0D2B24] mb-1">{l.company_name}</h3>
                                    <div className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                                        <MapPin className="w-3.5 h-3.5 text-[#0F8B6D]" /> {l.city}, {l.state}
                                    </div>
                                    <p className="text-xs text-slate-600 line-clamp-3">{l.description}</p>
                                </div>
                                <Link
                                    href={`/companies/${l.slug}`}
                                    className="mt-5 block text-center w-full py-2 rounded-lg border border-[#0F8B6D] text-[#0F8B6D] hover:bg-[#0F8B6D] hover:text-white text-xs font-semibold transition"
                                >
                                    View Profile &amp; Enquire
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
