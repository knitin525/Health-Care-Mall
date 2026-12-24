import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

interface Product {
    id: number;
    slug: string;
    category: string;
    title: string;
    summary: string;
    description: string | null;
    price_paise: number;
    license_name: string;
    version_label: string;
}

export default function ProductDetail({ product }: { product: Product }) {
    const { auth } = usePage<{ auth: { user: { id: number } | null } }>().props;

    return (
        <PublicLayout>
            <Head title={product.title} />
            <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#e6f4f4] text-[#087E83]">
                        {product.category}
                    </span>
                    <h1 className="text-3xl font-bold">{product.title}</h1>
                    <p className="text-slate-700 leading-relaxed">{product.description || product.summary}</p>

                    <div className="grid sm:grid-cols-3 gap-4 bg-[#F4F8FA] p-4 rounded-xl text-sm">
                        <div>
                            <div className="text-xs text-slate-500">Price (excl. GST)</div>
                            <div className="font-bold text-lg">₹{(product.price_paise / 100).toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-500">Version</div>
                            <div className="font-semibold">v{product.version_label}</div>
                        </div>
                        <div>
                            <div className="text-xs text-slate-500">License</div>
                            <div className="font-semibold">{product.license_name}</div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                        {auth.user ? (
                            <button
                                type="button"
                                onClick={() => router.post('/checkout/orders', { product_id: product.id })}
                                className="px-6 py-3 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm"
                            >
                                Create Checkout Order
                            </button>
                        ) : (
                            <Link
                                href="/login"
                                className="px-6 py-3 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold text-sm"
                            >
                                Sign in to Purchase
                            </Link>
                        )}
                        <Link href="/marketplace" className="text-sm font-medium text-slate-600 hover:underline">
                            &larr; Back to Marketplace
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
