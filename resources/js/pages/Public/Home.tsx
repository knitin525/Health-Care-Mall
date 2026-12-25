import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, BookOpen, Building2, CheckCircle2, ClipboardCheck, FileSpreadsheet, Search, ShieldCheck, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '@/layouts/PublicLayout';

interface Post {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    read_minutes: number;
    category_name: string | null;
}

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

export default function Home({
    featuredPosts,
    featuredProducts = [],
}: {
    featuredPosts: Post[];
    featuredProducts?: Product[];
}) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/marketplace', { q: searchQuery });
    };

    return (
        <PublicLayout>
            <Head title="The Digital Operating System for Healthcare Businesses" />

            {/* Light Airy Hero matching referral layout in Medical Green */}
            <section className="bg-gradient-to-b from-white via-[#F7FAF9] to-[#F7FAF9] border-b border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F6F2] text-[#0F8B6D] text-xs font-semibold tracking-wide uppercase">
                            Pharma &amp; Healthcare Operating System
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[#0D2B24]">
                            Run Your Pharma Business with{' '}
                            <span className="text-[#0F8B6D]">Clarity.</span>
                        </h1>
                        <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                            Replace fragmented WhatsApp and Excel reporting with daily field-force visibility, verified B2B supplier discovery, and ready-to-use healthcare templates.
                        </p>

                        {/* Search Bar matching referral */}
                        <form
                            onSubmit={handleSearch}
                            className="flex items-center bg-white border border-slate-200 rounded-xl p-1.5 shadow-sm max-w-lg focus-within:border-[#0F8B6D] transition"
                        >
                            <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search templates, visual aids, or kits..."
                                className="flex-1 px-3 py-2 text-sm bg-transparent outline-none text-[#0D2B24]"
                            />
                            <button
                                type="submit"
                                className="px-5 py-2.5 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-sm font-semibold transition shrink-0"
                            >
                                Explore
                            </button>
                        </form>

                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#0D2B24]">
                                <ShieldCheck className="w-4 h-4 text-[#0F8B6D]" /> Multi-Tenant Isolation
                            </span>
                            <span>•</span>
                            <span>Built for 5–50 MR Indian Pharma Teams</span>
                            <span>•</span>
                            <span>DPDP-Ready</span>
                        </div>
                    </div>

                    {/* Floating Clean Metric / Workflow Card on Right */}
                    <div className="lg:col-span-5 relative">
                        <div className="absolute -inset-4 bg-[#E8F6F2] rounded-3xl -z-10 opacity-70 blur-xl" />
                        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <span className="w-10 h-10 rounded-xl bg-[#E8F6F2] text-[#0F8B6D] flex items-center justify-center">
                                        <ClipboardCheck className="w-5 h-5" />
                                    </span>
                                    <div>
                                        <div className="text-sm font-bold text-[#0D2B24]">HCM Automation Pilot</div>
                                        <div className="text-xs text-slate-500">DCR · Tour Plans · Expenses · Targets</div>
                                    </div>
                                </div>
                                <span className="px-2.5 py-1 rounded-full bg-[#E8F6F2] text-[#0F8B6D] text-[11px] font-semibold">
                                    Active
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div className="p-3.5 rounded-xl bg-[#F7FAF9] border border-slate-100">
                                    <div className="text-slate-500">Starter Plan</div>
                                    <div className="text-lg font-bold text-[#0D2B24] mt-0.5">₹999<span className="text-xs font-normal text-slate-500">/mo</span></div>
                                    <div className="text-[#0F8B6D] font-medium mt-0.5">Up to 5 seats</div>
                                </div>
                                <div className="p-3.5 rounded-xl bg-[#F7FAF9] border border-slate-100">
                                    <div className="text-slate-500">Growth Plan</div>
                                    <div className="text-lg font-bold text-[#0D2B24] mt-0.5">₹2,999<span className="text-xs font-normal text-slate-500">/mo</span></div>
                                    <div className="text-[#0F8B6D] font-medium mt-0.5">Up to 20 seats</div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <Link href="/solutions/pharma" className="text-xs font-semibold text-[#0F8B6D] hover:underline inline-flex items-center gap-1">
                                    Explore workflow modules <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                                <Link href="/contact" className="px-3.5 py-1.5 rounded-lg bg-[#0D2B24] text-white text-xs font-semibold hover:bg-[#174238]">
                                    Book Demo
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Divisions matching "Featured Categories" */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-[#0D2B24]">Featured Divisions</h2>
                        <p className="text-sm text-slate-500 mt-1">Four integrated pillars built for healthcare &amp; pharma operations.</p>
                    </div>
                    <Link href="/pricing" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                        View Plans &rarr;
                    </Link>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {[
                        {
                            icon: FileSpreadsheet,
                            title: 'HCM Automation',
                            desc: 'Tour plans, mobile-first Daily Call Reports (DCR), duplicate-guarded expenses & territory attainment.',
                            meta: 'SAAS SUBSCRIPTIONS',
                            href: '/solutions/pharma',
                        },
                        {
                            icon: Store,
                            title: 'HCM Marketplace',
                            desc: 'Original, rights-cleared pharma visual-aid layouts, DCR spreadsheet kits & MR onboarding decks.',
                            meta: 'DIGITAL PRODUCTS',
                            href: '/marketplace',
                        },
                        {
                            icon: Building2,
                            title: 'HCM Connect',
                            desc: 'Searchable B2B directory for PCD franchise firms, third-party manufacturers & distributors.',
                            meta: 'B2B MEMBERSHIPS',
                            href: '/directory',
                        },
                        {
                            icon: Sparkles,
                            title: 'HCM Affiliate',
                            desc: 'Curated wellness & device discovery with transparent merchant disclosures and external checkout.',
                            meta: 'PARTNER COMMISSIONS',
                            href: '/health-store',
                        },
                        {
                            icon: ShoppingBag,
                            title: 'HCM Own Brands',
                            desc: 'Compliance-cleared wellness & personal-care SKUs with FEFO batch tracking and recall controls.',
                            meta: 'PRODUCT SALES MARGIN',
                            href: '/our-brands',
                        },
                        {
                            icon: BookOpen,
                            title: 'HCM Resources',
                            desc: 'Reviewed pharmaceutical awareness, medicine education & B2B operational guides.',
                            meta: 'CONTENT & LEADS',
                            href: '/resources',
                        },
                    ].map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="bg-white rounded-2xl border border-slate-200/90 p-6 hover:border-[#0F8B6D] hover:shadow-sm transition group"
                        >
                            <span className="w-11 h-11 rounded-xl bg-[#E8F6F2] text-[#0F8B6D] flex items-center justify-center mb-4 group-hover:bg-[#0F8B6D] group-hover:text-white transition">
                                <item.icon className="w-5 h-5" />
                            </span>
                            <h3 className="font-bold text-lg text-[#0D2B24] mb-2">{item.title}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed mb-4">{item.desc}</p>
                            <div className="text-[11px] font-bold tracking-wider text-[#0F8B6D] uppercase">
                                {item.meta} &rarr;
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Trending Marketplace matching "Trending Courses" */}
            {featuredProducts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-[#0D2B24]">Trending in Marketplace</h2>
                            <p className="text-sm text-slate-500 mt-1">Ready-to-use templates and visual-aid packs for your team.</p>
                        </div>
                        <Link href="/marketplace" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                            Browse All &rarr;
                        </Link>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {featuredProducts.map((p) => (
                            <Link
                                key={p.id}
                                href={`/products/${p.slug}`}
                                className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between hover:border-[#0F8B6D] hover:shadow-sm transition"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#E8F6F2] text-[#0F8B6D]">
                                            {p.category}
                                        </span>
                                        <span className="text-[11px] font-semibold text-slate-400">v{p.version_label}</span>
                                    </div>
                                    <h3 className="font-bold text-base text-[#0D2B24] leading-snug mb-2">{p.title}</h3>
                                    <p className="text-xs text-slate-500 line-clamp-2">{p.summary}</p>
                                </div>
                                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-xs text-slate-500 truncate pr-2">{p.license_name}</span>
                                    <span className="font-bold text-base text-[#0D2B24] shrink-0">
                                        ₹{(p.price_paise / 100).toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Rounded Green CTA Banner matching referral */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                <div className="rounded-3xl bg-gradient-to-r from-[#0F8B6D] to-[#0B6E56] text-white px-8 py-12 sm:py-14 text-center shadow-sm">
                    <h2 className="text-2xl sm:text-3xl font-bold max-w-2xl mx-auto">
                        Start running your pharma operations with clarity today
                    </h2>
                    <p className="text-sm sm:text-base text-emerald-50 max-w-xl mx-auto mt-3">
                        Launch a 4-week guided pilot for your field force or equip your team with licensed templates.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/contact"
                            className="px-6 py-2.5 rounded-lg bg-white text-[#0F8B6D] hover:bg-emerald-50 font-semibold text-sm transition"
                        >
                            Book a Demo
                        </Link>
                        <Link
                            href="/solutions/pharma"
                            className="px-6 py-2.5 rounded-lg border border-white/40 hover:bg-white/10 text-white font-semibold text-sm transition"
                        >
                            Explore Software
                        </Link>
                    </div>
                </div>
            </section>

            {/* Featured Resources */}
            {featuredPosts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="flex items-end justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-[#0D2B24]">HCM Resources</h2>
                            <p className="text-xs text-slate-500 mt-0.5">Reviewed pharmaceutical awareness &amp; field-force guides.</p>
                        </div>
                        <Link href="/resources" className="text-xs font-semibold text-[#0F8B6D] hover:underline">
                            All articles &rarr;
                        </Link>
                    </div>
                    <div className="grid md:grid-cols-3 gap-5">
                        {featuredPosts.map((post) => (
                            <article key={post.id} className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between">
                                <div>
                                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F6F2] text-[#0F8B6D] mb-2.5">
                                        {post.category_name ?? 'Resources'}
                                    </span>
                                    <h3 className="font-bold text-base mb-1.5">
                                        <Link href={`/resources/${post.slug}`} className="hover:text-[#0F8B6D]">
                                            {post.title}
                                        </Link>
                                    </h3>
                                    <p className="text-xs text-slate-600">{post.excerpt}</p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex justify-between">
                                    <span>{post.read_minutes} min read</span>
                                    <span className="inline-flex items-center gap-1 text-[#0F8B6D] font-medium">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Reviewed
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
