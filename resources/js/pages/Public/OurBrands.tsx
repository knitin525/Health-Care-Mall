import { Head, Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface Sku {
    id: number;
    slug: string;
    title: string;
    category: string;
    pack_size: string;
    legal_seller_name: string;
    mrp_paise: number;
    sale_price_paise: number;
    brand: { name: string };
}

export default function OurBrands({
    checkoutEnabled,
    skus,
}: {
    checkoutEnabled: boolean;
    skus: Sku[];
}) {
    return (
        <PublicLayout>
            <Head title="Our Brands — Compliant Wellness & Personal Care" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div className="rounded-3xl bg-[#0B4F3E] text-white p-8 sm:p-12 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
                    <div className="space-y-3 max-w-2xl">
                        <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-emerald-200">
                            HCM Own Brands
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-bold">Quality-Verified Wellness &amp; Personal Care</h1>
                        <p className="text-emerald-100 text-sm sm:text-base">
                            Only compliance-cleared, non-prescription SKUs with verified manufacturer, legal seller, and FEFO batch traceability.
                        </p>
                    </div>
                    <span className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-xs font-semibold">
                        Checkout Mode: {checkoutEnabled ? 'Sandbox Active' : 'Informational Only'}
                    </span>
                </div>

                {skus.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
                        <ShieldCheck className="w-8 h-8 text-[#0F8B6D] mx-auto" />
                        <h2 className="text-lg font-bold text-[#0D2B24]">No Cleared Own-Brand SKUs Published Yet</h2>
                        <p className="text-sm text-slate-600 max-w-lg mx-auto">
                            Own-brand products remain hidden until SKU-specific regulatory, manufacturer, label, and batch QA approvals are completed.
                        </p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {skus.map((sku) => (
                            <div key={sku.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:border-[#0F8B6D] transition">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#E8F6F2] text-[#0F8B6D]">
                                        {sku.brand.name} · {sku.category.replace(/_/g, ' ')}
                                    </span>
                                    <h3 className="font-bold text-base text-[#0D2B24] mt-3 mb-1">{sku.title}</h3>
                                    <div className="text-xs text-slate-500 mb-3">Pack: {sku.pack_size} · Seller: {sku.legal_seller_name}</div>
                                </div>
                                <div className="pt-3 border-t border-slate-100 space-y-3">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-lg font-bold text-[#0D2B24]">₹{(sku.sale_price_paise / 100).toLocaleString('en-IN')}</span>
                                        {sku.mrp_paise > sku.sale_price_paise && (
                                            <span className="text-xs text-slate-400 line-through">₹{(sku.mrp_paise / 100).toLocaleString('en-IN')}</span>
                                        )}
                                    </div>
                                    <Link
                                        href={`/shop/${sku.slug}`}
                                        className="block text-center w-full py-2 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-xs font-semibold transition"
                                    >
                                        View Product Facts
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
