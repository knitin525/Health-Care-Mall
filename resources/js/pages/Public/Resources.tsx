import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/layouts/PublicLayout';

interface PostItem {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    author_name: string;
    read_minutes: number;
    category_name: string | null;
}

export default function Resources({
    posts,
    categories,
    filters,
}: {
    posts: PostItem[];
    categories: Array<{ id: number; slug: string; name: string }>;
    filters: { category: string; q: string };
}) {
    const [q, setQ] = useState(filters.q ?? '');

    return (
        <PublicLayout>
            <Head title="HCM Resources — Healthcare & Pharma Insights" />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">HCM Resources</h1>
                        <p className="text-slate-600 mt-1 text-sm">
                            Reviewed pharmaceutical awareness and operational guides.
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/resources', { q, category: filters.category });
                        }}
                        className="flex gap-2"
                    >
                        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles..." className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                        <button type="submit" className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-sm font-semibold">Search</button>
                    </form>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/resources"
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                            !filters.category ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-white text-slate-700 border-slate-300'
                        }`}
                    >
                        All
                    </Link>
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/resources?category=${cat.slug}`}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                                filters.category === cat.slug ? 'bg-[#087E83] text-white border-[#087E83]' : 'bg-white text-slate-700 border-slate-300'
                            }`}
                        >
                            {cat.name}
                        </Link>
                    ))}
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {posts.length === 0 ? (
                        <div className="col-span-3 bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                            No published articles in this category yet.
                        </div>
                    ) : posts.map((post) => (
                        <article key={post.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
                            <div>
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f4f4] text-[#087E83]">
                                    {post.category_name ?? 'Resources'}
                                </span>
                                <h2 className="font-bold text-lg mt-3 mb-2">
                                    <Link href={`/resources/${post.slug}`} className="hover:text-[#087E83]">{post.title}</Link>
                                </h2>
                                <p className="text-sm text-slate-600">{post.excerpt}</p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                                <span>{post.author_name}</span>
                                <span>{post.read_minutes} min read</span>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
