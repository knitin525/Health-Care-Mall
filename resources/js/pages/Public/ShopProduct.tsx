import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

interface SkuDetail {
    slug: string;
    title: string;
    category: string;
    pack_size: string;
    manufacturer_name: string;
    legal_seller_name: string;
    licence_number: string | null;
    ingredients_or_specs: string;
    warnings: string;
    mrp_paise: number;
    sale_price_paise: number;
    brand: { name: string };
}

export default function ShopProduct({
    checkoutEnabled,
    sku,
    availableStock,
}: {
    checkoutEnabled: boolean;
    sku: SkuDetail;
    availableStock: number;
}) {
    const { auth } = usePage<{ auth: { user: { id: number } | null } }>().props;
    const { data, setData, post, processing, errors } = useForm({
        quantity: 1,
        shipping_city: '',
        shipping_pincode: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/shop/${sku.slug}/order`);
    };

    return (
        <PublicLayout>
            <Head title={sku.title} />
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-12 gap-8">
                <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 space-y-5">
                    <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F6F2] text-[#0F8B6D]">
                        {sku.brand.name} · {sku.category.replace(/_/g, ' ')}
                    </span>
                    <h1 className="text-3xl font-bold text-[#0D2B24]">{sku.title}</h1>
                    <div className="flex items-baseline gap-3">
                        <span className="text-2xl font-bold text-[#0D2B24]">₹{(sku.sale_price_paise / 100).toLocaleString('en-IN')}</span>
                        {sku.mrp_paise > sku.sale_price_paise && (
                            <span className="text-sm text-slate-400 line-through">MRP ₹{(sku.mrp_paise / 100).toLocaleString('en-IN')}</span>
                        )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs bg-[#F7FAF9] p-4 rounded-xl border border-slate-100">
                        <div><span className="text-slate-500">Pack Size:</span> <strong>{sku.pack_size}</strong></div>
                        <div><span className="text-slate-500">Available Units:</span> <strong>{availableStock}</strong></div>
                        <div><span className="text-slate-500">Manufacturer:</span> <strong>{sku.manufacturer_name}</strong></div>
                        <div><span className="text-slate-500">Legal Seller:</span> <strong>{sku.legal_seller_name}</strong></div>
                    </div>

                    <div className="space-y-2 text-sm text-slate-700">
                        <h3 className="font-bold text-[#0D2B24]">Ingredients / Specifications</h3>
                        <p>{sku.ingredients_or_specs}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        <strong>Safety &amp; Warnings:</strong> {sku.warnings}
                    </div>
                    <Link href="/our-brands" className="inline-block text-sm font-semibold text-[#0F8B6D] hover:underline">
                        &larr; Back to Our Brands
                    </Link>
                </div>

                <div className="md:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
                    <h2 className="font-bold text-lg text-[#0D2B24]">Order (Sandbox)</h2>
                    {!checkoutEnabled ? (
                        <p className="text-xs text-slate-600">
                            Physical checkout is currently disabled pending seller and fulfilment clearance.
                        </p>
                    ) : !auth.user ? (
                        <Link href="/login" className="block text-center py-2.5 rounded-lg bg-[#0F8B6D] text-white font-semibold text-sm">
                            Sign in to Order
                        </Link>
                    ) : (
                        <form onSubmit={submit} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity</label>
                                <input type="number" min={1} max={10} value={data.quantity} onChange={(e) => setData('quantity', Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery City</label>
                                <input type="text" value={data.shipping_city} onChange={(e) => setData('shipping_city', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">6-Digit PIN Code</label>
                                <input type="text" maxLength={6} value={data.shipping_pincode} onChange={(e) => setData('shipping_pincode', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                                {errors.shipping_pincode && <p className="text-xs text-rose-600 mt-1">{errors.shipping_pincode}</p>}
                            </div>
                            <button type="submit" disabled={processing || availableStock < 1} className="w-full py-2.5 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white font-semibold text-sm disabled:opacity-50">
                                {processing ? 'Reserving FEFO Stock...' : 'Place Sandbox Order'}
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
