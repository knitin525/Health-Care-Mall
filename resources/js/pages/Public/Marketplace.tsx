import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/layouts/PublicLayout';

interface Product {
    id: number;
    slug: string;
    category: string;
    title: string;
    summary: string;
    price_paise: number;
    license_name: string;
    version_label: string;
}

export default function Marketplace({
    products,
    categories,
    filters,
}: {
    products: Product[];
    categories: string[];
    filters: { category: string; q: string };
}) {
    const [q, setQ] = useState(filters.q ?? '');

    return (
        <PublicLayout>
            <Head title="HCM Marketplace — Pharma Templates & Visual Aids" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">HCM Marketplace</h1>
                        <p className="text-slate-600 mt-1 text-sm">
                            Original, rights-cleared pharma visual-aid layouts, reporting spreadsheets, and training decks.
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/marketplace', { q, category: filters.category });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search templates..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                        <button type="submit" className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                            Search
                        </button>
                    </form>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/marketplace"
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                            !filters.category ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-white text-slate-700 border-slate-300'
                        }`}
                    >
                        All
                    </Link>
                    {categories.map((cat) => (
                        <Link
                            key={cat}
                            href={`/marketplace?category=${encodeURIComponent(cat)}`}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                                filters.category === cat ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-white text-slate-700 border-slate-300'
                            }`}
                        >
                            {cat}
                        </Link>
                    ))}
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {products.length === 0 ? (
                        <div className="col-span-3 bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                            No published products match your filter.
                        </div>
                    ) : products.map((p) => (
                        <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
                            <div>
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f4f4] text-[#087E83]">
                                    {p.category}
                                </span>
                                <h2 className="font-bold text-lg mt-3 mb-2">{p.title}</h2>
                                <p className="text-sm text-slate-600">{p.summary}</p>
                            </div>
                            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                                <div>
                                    <div className="text-lg font-bold">₹{(p.price_paise / 100).toLocaleString('en-IN')}</div>
                                    <div className="text-[11px] text-slate-500">v{p.version_label} · {p.license_name}</div>
                                </div>
                                <Link
                                    href={`/products/${p.slug}`}
                                    className="px-4 py-2 rounded-lg bg-[#123440] hover:bg-[#1c4c5d] text-white text-xs font-semibold"
                                >
                                    View &amp; Buy
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
