import { Head, Link } from '@inertiajs/react';
import { ExternalLink, ShoppingBag } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface OfferDetail {
    slug: string;
    external_asin_or_id: string;
    category: string;
    title: string;
    editorial_summary: string;
    image_url: string | null;
    provider: {
        name: string;
        disclosure_text: string;
    };
}

export default function AffiliateOfferDetail({ offer }: { offer: OfferDetail }) {
    return (
        <PublicLayout>
            <Head title={`${offer.title} — Health Store`} />
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-10 grid md:grid-cols-12 gap-8 items-start">
                    <div className="md:col-span-5 aspect-square w-full rounded-md bg-white border border-slate-200 flex items-center justify-center p-4">
                        {offer.image_url ? (
                            <img src={offer.image_url} alt={offer.title} className="w-full h-full object-contain" />
                        ) : (
                            <ShoppingBag className="w-16 h-16 text-[#0F8B6D]" />
                        )}
                    </div>

                    <div className="md:col-span-7 space-y-5">
                        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded bg-[#E8F6F2] text-[#0F8B6D]">
                            {offer.category}
                        </span>
                        <h1 className="font-display text-3xl font-bold text-[#0D2B24]">{offer.title}</h1>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{offer.editorial_summary}</p>

                        <div className="bg-[#F7FAF9] rounded-md border border-slate-200 p-4 text-xs space-y-1.5 text-slate-600">
                            <div><strong>Merchant:</strong> {offer.provider.name}</div>
                            <div><strong>Product Reference / ASIN:</strong> {offer.external_asin_or_id}</div>
                            <div><strong>Pricing &amp; Availability:</strong> Check price at {offer.provider.name}</div>
                        </div>

                        <div className="pt-2 space-y-3">
                            <a
                                href={`/go/offer/${offer.slug}?placement=offer_detail`}
                                target="_blank"
                                rel="sponsored noopener noreferrer"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white font-semibold text-sm transition"
                            >
                                View on {offer.provider.name} <ExternalLink className="w-4 h-4" />
                            </a>
                            <p className="text-xs text-slate-500">{offer.provider.disclosure_text}</p>
                        </div>

                        <div className="pt-2">
                            <Link href="/health-store" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                                &larr; Back to Health Store
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
