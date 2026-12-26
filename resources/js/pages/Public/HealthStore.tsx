import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Search, ShieldAlert, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import PublicLayout from '@/layouts/PublicLayout';

interface Offer {
    id: number;
    slug: string;
    category: string;
    title: string;
    editorial_summary: string;
    image_url?: string | null;
    provider: {
        name: string;
        disclosure_text: string;
    };
}

export default function HealthStore({
    channelEnabled,
    offers,
    categories,
    filters,
}: {
    channelEnabled: boolean;
    offers: Offer[];
    categories: string[];
    filters: { category: string; q?: string };
}) {
    const [q, setQ] = useState(filters.q ?? '');
    const [visibleCount, setVisibleCount] = useState(9);

    useEffect(() => {
        setVisibleCount(9);
    }, [filters.category, filters.q]);

    const visibleOffers = offers.slice(0, visibleCount);

    return (
        <PublicLayout>
            <Head title="Health Store — Curated OTC & Wellness Discovery" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                {/* Deep Forest Green Storefront Banner matching referral */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0B4F3E] to-[#083B2E] text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-8 space-y-4">
                        <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-emerald-200">
                            HCM Affiliate · OTC &amp; Wellness Mall
                        </span>
                        <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
                            Curated OTC &amp; Wellness Essentials
                        </h1>
                        <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                            Compare vitamins, personal care, baby care, skin health, and home monitoring devices. All purchases complete directly on Amazon India.
                        </p>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.get('/health-store', { q, category: filters.category });
                            }}
                            className="flex items-center bg-white rounded-xl p-1.5 max-w-md"
                        >
                            <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
                            <input
                                type="search"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search OTC & wellness products..."
                                className="flex-1 px-3 py-2 text-sm bg-transparent outline-none text-[#0D2B24]"
                            />
                            <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F8B6D] text-white text-xs font-semibold">
                                Search
                            </button>
                        </form>
                    </div>
                    <div className="md:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 text-xs text-emerald-50 space-y-2">
                        <div className="font-bold text-white uppercase tracking-wider">Amazon Associate Disclosure</div>
                        <p>As an Amazon Associate I earn from qualifying purchases. HealthcareMall.in provides editorial discovery only — no internal cart or prescription sales.</p>
                    </div>
                </div>

                {!channelEnabled ? (
                    <div className="bg-white rounded-2xl border border-amber-200 p-8 text-center space-y-3">
                        <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
                        <h2 className="font-display text-xl font-bold text-[#0D2B24]">Affiliate Discovery Channel Pending Program Approval</h2>
                        <p className="text-sm text-slate-600 max-w-xl mx-auto">
                            This channel is disabled by default until partner terms, tracking IDs, and editorial disclosures are verified by the owner.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href="/health-store"
                                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition ${
                                    !filters.category ? 'bg-[#0F8B6D] text-white border-[#0F8B6D]' : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F8B6D]'
                                }`}
                            >
                                All Categories
                            </Link>
                            {categories.map((cat) => (
                                <Link
                                    key={cat}
                                    href={`/health-store?category=${encodeURIComponent(cat)}`}
                                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition ${
                                        filters.category === cat ? 'bg-[#0F8B6D] text-white border-[#0F8B6D]' : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F8B6D]'
                                    }`}
                                >
                                    {cat}
                                </Link>
                            ))}
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {offers.length === 0 ? (
                                <div className="col-span-full bg-white rounded-lg border border-slate-200 p-10 text-center text-sm text-slate-500">
                                    No OTC products match your filter.
                                </div>
                            ) : visibleOffers.map((offer) => (
                                <div key={offer.id} className="bg-white rounded-lg border border-slate-200 p-5 flex flex-col justify-between hover:border-[#0F8B6D] hover:shadow-sm transition">
                                    <div>
                                        <Link href={`/offers/${offer.slug}`} className={`aspect-square w-full rounded-md border border-slate-100 flex flex-col items-center justify-center p-4 mb-4 relative ${offer.image_url ? 'bg-white' : 'bg-gradient-to-br from-[#F7FAF9] to-[#E8F6F2]'}`}>
                                            <span className="absolute top-2.5 right-2.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                                OTC Guide
                                            </span>
                                            {offer.image_url ? (
                                                <img src={offer.image_url} alt={offer.title} className="w-full h-full object-contain" />
                                            ) : (
                                                <>
                                                    <ShoppingBag className="w-10 h-10 text-[#0F8B6D] mb-1.5" />
                                                    <span className="text-[11px] font-semibold text-[#0F8B6D]">{offer.category}</span>
                                                </>
                                            )}
                                        </Link>
                                        <h3 className="font-display font-bold text-lg text-[#0D2B24] mb-2">
                                            <Link href={`/offers/${offer.slug}`} className="hover:text-[#0F8B6D]">{offer.title}</Link>
                                        </h3>
                                        <p className="text-xs text-slate-600 line-clamp-3">{offer.editorial_summary}</p>
                                    </div>
                                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                                        <div className="text-xs font-semibold text-[#0D2B24]">Check price at {offer.provider.name}</div>
                                        <a
                                            href={`/go/offer/${offer.slug}`}
                                            target="_blank"
                                            rel="sponsored noopener noreferrer"
                                            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-xs font-semibold transition"
                                        >
                                            View at {offer.provider.name} <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                        <p className="text-[10px] text-slate-400 leading-snug">{offer.provider.disclosure_text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {visibleCount < offers.length && (
                            <div className="pt-4 text-center">
                                <button
                                    type="button"
                                    onClick={() => setVisibleCount((prev) => prev + 9)}
                                    className="px-7 py-3 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white font-semibold text-sm shadow-xs transition"
                                >
                                    Show More ({Math.min(9, offers.length - visibleCount)} more)
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </PublicLayout>
    );
}
