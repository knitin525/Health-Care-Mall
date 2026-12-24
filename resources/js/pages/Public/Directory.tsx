import { Head, Link, router } from '@inertiajs/react';
import { BadgeCheck, MapPin } from 'lucide-react';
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
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">HCM Connect Directory</h1>
                        <p className="text-slate-600 mt-1 text-sm">
                            Discover PCD franchise companies, third-party manufacturers, and verified pharma service suppliers.
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/directory', { q, category: filters.category });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search company or city..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                        <button type="submit" className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                            Search
                        </button>
                    </form>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.length === 0 ? (
                        <div className="col-span-3 bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                            No approved listings match your search.
                        </div>
                    ) : listings.map((l) => (
                        <div key={l.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
                                        {l.category.replace(/_/g, ' ')}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        {l.is_sponsored && (
                                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                                Sponsored
                                            </span>
                                        )}
                                        {l.is_verified_active && (
                                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                                                <BadgeCheck className="w-3.5 h-3.5" /> Verified
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <h2 className="font-bold text-lg mb-1">{l.company_name}</h2>
                                <div className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                                    <MapPin className="w-3.5 h-3.5" /> {l.city}, {l.state}
                                </div>
                                <p className="text-sm text-slate-600 line-clamp-3">{l.description}</p>
                            </div>
                            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center">
                                <Link href={`/companies/${l.slug}`} className="text-sm font-semibold text-[#087E83] hover:underline">
                                    View Profile &amp; Enquire &rarr;
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
