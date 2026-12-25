import { Head, Link } from '@inertiajs/react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface Offer {
    id: number;
    slug: string;
    category: string;
    title: string;
    editorial_summary: string;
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
    filters: { category: string };
}) {
    return (
        <PublicLayout>
            <Head title="Health Store — Editorial Partner Discovery" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                {/* Deep Forest Green Storefront Banner inspired by reference */}
                <div className="rounded-3xl bg-[#0B4F3E] text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-8 space-y-4">
                        <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-emerald-200">
                            HCM Affiliate · Editorial Discovery
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
                            Curated Health &amp; Personal-Care Essentials
                        </h1>
                        <p className="text-emerald-100 text-sm sm:text-base max-w-2xl">
                            Editorial guides for thermometers, monitoring devices, hygiene, and wellness accessories. Purchases occur directly on the verified merchant&apos;s website.
                        </p>
                    </div>
                    <div className="md:col-span-4 bg-white/10 border border-white/15 rounded-2xl p-5 text-xs text-emerald-50 space-y-2">
                        <div className="font-bold text-white uppercase tracking-wider">Disclosure</div>
                        <p>As an Amazon Associate and partner publisher, HealthcareMall.in earns from qualifying purchases. No internal cart or markup is added.</p>
                    </div>
                </div>

                {!channelEnabled ? (
                    <div className="bg-white rounded-2xl border border-amber-200 p-8 text-center space-y-3">
                        <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
                        <h2 className="text-lg font-bold text-[#0D2B24]">Affiliate Discovery Channel Pending Program Approval</h2>
                        <p className="text-sm text-slate-600 max-w-xl mx-auto">
                            This channel is disabled by default until partner terms, tracking IDs, and editorial disclosures are verified by the owner.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/health-store"
                                className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                                    !filters.category ? 'bg-[#0F8B6D] text-white border-[#0F8B6D]' : 'bg-white text-slate-700 border-slate-200'
                                }`}
                            >
                                All Categories
                            </Link>
                            {categories.map((cat) => (
                                <Link
                                    key={cat}
                                    href={`/health-store?category=${encodeURIComponent(cat)}`}
                                    className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                                        filters.category === cat ? 'bg-[#0F8B6D] text-white border-[#0F8B6D]' : 'bg-white text-slate-700 border-slate-200'
                                    }`}
                                >
                                    {cat}
                                </Link>
                            ))}
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {offers.map((offer) => (
                                <div key={offer.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#E8F6F2] text-[#0F8B6D]">
                                            {offer.category}
                                        </span>
                                        <h3 className="font-bold text-base text-[#0D2B24] mt-3 mb-2">{offer.title}</h3>
                                        <p className="text-xs text-slate-600 line-clamp-3">{offer.editorial_summary}</p>
                                    </div>
                                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                                        <div className="text-[11px] text-slate-500">Check price at {offer.provider.name}</div>
                                        <a
                                            href={`/go/offer/${offer.slug}`}
                                            target="_blank"
                                            rel="sponsored noopener noreferrer"
                                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-xs font-semibold transition"
                                        >
                                            View at {offer.provider.name} <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                        <p className="text-[10px] text-slate-400 leading-snug">{offer.provider.disclosure_text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>
        </PublicLayout>
    );
}
