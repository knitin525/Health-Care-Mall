import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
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
            <Head title="Explore Marketplace — HCM Templates & Visual Aids" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                {/* Breadcrumb & Header matching referral */}
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
                    <div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                            <Link href="/" className="hover:text-[#0F8B6D]">Home</Link> &rsaquo; Marketplace
                        </div>
                        <h1 className="text-3xl font-bold text-[#0D2B24]">Explore Marketplace</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {products.length} rights-cleared digital asset{products.length === 1 ? '' : 's'} available
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/marketplace', { q, category: filters.category });
                        }}
                        className="flex items-center bg-white border border-slate-200 rounded-xl px-3 py-1.5 w-full sm:w-80"
                    >
                        <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search templates, decks..."
                            className="flex-1 text-sm bg-transparent outline-none"
                        />
                        <button type="submit" className="text-xs font-semibold text-[#0F8B6D] ml-2">Go</button>
                    </form>
                </div>

                {/* Left Filter Sidebar + Right 3-col Grid matching referral */}
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-sm text-[#0D2B24]">Categories</h2>
                            {filters.category && (
                                <Link href="/marketplace" className="text-xs text-[#0F8B6D] hover:underline">Clear</Link>
                            )}
                        </div>
                        <div className="space-y-2 text-sm">
                            <Link
                                href="/marketplace"
                                className={`block px-3 py-2 rounded-lg transition ${
                                    !filters.category ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                All Categories
                            </Link>
                            {categories.map((cat) => (
                                <Link
                                    key={cat}
                                    href={`/marketplace?category=${encodeURIComponent(cat)}`}
                                    className={`block px-3 py-2 rounded-lg transition ${
                                        filters.category === cat ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    {cat}
                                </Link>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                            <div className="font-semibold text-[#0D2B24]">License Scope</div>
                            <p>All assets include single-company commercial usage rights and private signed downloads.</p>
                        </div>
                    </aside>

                    <div className="lg:col-span-9 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {products.length === 0 ? (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                                No published products match your filter.
                            </div>
                        ) : products.map((p) => (
                            <div key={p.id} className="bg-white rounded-lg border border-slate-200 p-5 flex flex-col justify-between hover:border-[#0F8B6D] transition">
                                <div>
                                    <div className="aspect-square w-full rounded-md bg-gradient-to-br from-[#E8F6F2] to-[#F7FAF9] border border-slate-100 flex items-center justify-between p-4 mb-4">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F8B6D]">{p.category}</span>
                                        <span className="text-[11px] font-mono text-slate-500">v{p.version_label}</span>
                                    </div>
                                    <h3 className="font-bold text-base text-[#0D2B24] mb-1.5">{p.title}</h3>
                                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{p.summary}</p>
                                </div>
                                <div className="space-y-3 pt-3 border-t border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] text-slate-500 truncate pr-2">{p.license_name}</span>
                                        <span className="text-lg font-bold text-[#0D2B24]">₹{(p.price_paise / 100).toLocaleString('en-IN')}</span>
                                    </div>
                                    <Link
                                        href={`/products/${p.slug}`}
                                        className="block text-center w-full py-2 rounded-lg border border-[#0F8B6D] text-[#0F8B6D] hover:bg-[#0F8B6D] hover:text-white text-xs font-semibold transition"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
