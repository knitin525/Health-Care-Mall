import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Baby,
    BookOpen,
    Building2,
    CheckCircle2,
    ExternalLink,
    FileSpreadsheet,
    HeartPulse,
    Pill,
    Search,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Store,
    Sun,
} from 'lucide-react';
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

const MALL_CATEGORIES = [
    { name: 'Vitamins', sub: 'Daily nutrition', icon: Pill, bg: 'bg-emerald-50 text-[#0F8B6D]' },
    { name: 'Personal Care', sub: 'Daily essentials', icon: HeartPulse, bg: 'bg-teal-50 text-[#0F8B6D]' },
    { name: 'Baby & Care', sub: 'Gentle & safe', icon: Baby, bg: 'bg-amber-50 text-amber-700' },
    { name: 'Supplements', sub: 'Strength & recovery', icon: Sparkles, bg: 'bg-emerald-50 text-[#0F8B6D]' },
    { name: 'Skin Health', sub: 'Daily skin care', icon: Sun, bg: 'bg-lime-50 text-emerald-700' },
    { name: 'Devices & OTC', sub: 'Home monitoring', icon: Activity, bg: 'bg-cyan-50 text-teal-700' },
];

export default function Home({
    featuredPosts,
    featuredProducts = [],
    featuredOffers = [],
}: {
    featuredPosts: Post[];
    featuredProducts?: Product[];
    featuredOffers?: Offer[];
}) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/health-store', { q: searchQuery });
    };

    return (
        <PublicLayout>
            <Head title="HealthcareMall.in — Health Store, Pharma SaaS & Wellness Mall" />

            {/* Deep Forest Green Mall Hero Banner matching referral image */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
                <div className="rounded-xl bg-gradient-to-br from-[#0B4F3E] via-[#0D5B47] to-[#083B2E] text-white p-8 sm:p-12 lg:p-14 grid lg:grid-cols-12 gap-10 items-center shadow-sm">
                    <div className="lg:col-span-7 space-y-6">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold tracking-wider uppercase">
                            India&apos;s Healthcare Mall &amp; B2B Ecosystem
                        </span>
                        <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.06] text-white">
                            Premium Health &amp; Wellness Essentials at Your Doorstep
                        </h1>
                        <p className="text-base sm:text-lg text-emerald-100 max-w-xl leading-relaxed">
                            Discover curated OTC wellness essentials on Amazon India, explore compliance-ready own brands, or run your pharma field team with HCM Automation.
                        </p>

                        <form
                            onSubmit={handleSearch}
                            className="flex items-center bg-white rounded-xl p-1.5 shadow-md max-w-lg"
                        >
                            <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search vitamins, devices, or wellness essentials..."
                                className="flex-1 px-3 py-2.5 text-sm sm:text-base bg-transparent outline-none text-[#0D2B24]"
                            />
                            <button
                                type="submit"
                                className="px-5 py-2.5 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-sm sm:text-base font-semibold transition shrink-0"
                            >
                                Shop Store
                            </button>
                        </form>

                        <div className="flex flex-wrap gap-3 pt-1">
                            <Link
                                href="/health-store"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0B4F3E] hover:bg-emerald-50 font-semibold text-sm sm:text-base transition"
                            >
                                Shop Wellness &amp; OTC <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/solutions/pharma"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-sm sm:text-base transition"
                            >
                                Explore Pharma SaaS
                            </Link>
                        </div>
                    </div>

                    {/* Right Mall Showcase Card */}
                    <div className="lg:col-span-5">
                        <div className="bg-white text-[#0D2B24] rounded-2xl p-6 shadow-lg space-y-5">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-[#0F8B6D]">Healthcare Mall Hub</div>
                                    <div className="font-display text-xl font-bold mt-0.5">6 Integrated Divisions</div>
                                </div>
                                <span className="w-11 h-11 rounded-xl bg-[#E8F6F2] text-[#0F8B6D] flex items-center justify-center">
                                    <ShieldCheck className="w-6 h-6" />
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                                <Link href="/health-store" className="p-3.5 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <div className="font-bold text-[#0D2B24]">Health Store</div>
                                    <div className="text-slate-500 text-xs mt-0.5">OTC &amp; Partner Picks</div>
                                </Link>
                                <Link href="/our-brands" className="p-3.5 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <div className="font-bold text-[#0D2B24]">Our Brands</div>
                                    <div className="text-slate-500 text-xs mt-0.5">Compliance-Cleared</div>
                                </Link>
                                <Link href="/solutions/pharma" className="p-3.5 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <div className="font-bold text-[#0D2B24]">HCM Automation</div>
                                    <div className="text-slate-500 text-xs mt-0.5">DCR &amp; Tour Plans</div>
                                </Link>
                                <Link href="/marketplace" className="p-3.5 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <div className="font-bold text-[#0D2B24]">Digital Kits</div>
                                    <div className="text-slate-500 text-xs mt-0.5">Visual Aids &amp; SOPs</div>
                                </Link>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug">
                                Educational &amp; operational platform only. Prescription drugs are never sold here.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6 Circular Mall Categories Row matching referral */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 text-center">
                    {MALL_CATEGORIES.map((cat) => (
                        <Link
                            key={cat.name}
                            href={`/health-store?category=${encodeURIComponent(cat.name)}`}
                            className="group flex flex-col items-center space-y-2.5"
                        >
                            <span className={`w-24 h-24 rounded-full ${cat.bg} border border-slate-200/70 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:border-[#0F8B6D] transition`}>
                                <cat.icon className="w-9 h-9" />
                            </span>
                            <div>
                                <div className="font-display font-bold text-base text-[#0D2B24] group-hover:text-[#0F8B6D]">{cat.name}</div>
                                <div className="text-xs text-slate-500">{cat.sub}</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Curated OTC & Wellness Essentials (Amazon India) matching Flash Sale / Best Sellers grid */}
            {featuredOffers.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-display text-3xl font-bold text-[#0D2B24]">
                                Curated OTC &amp; Wellness Picks
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Editorial partner discovery · As an Amazon Associate I earn from qualifying purchases.
                            </p>
                        </div>
                        <Link href="/health-store" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                            View All OTC Picks &rarr;
                        </Link>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {featuredOffers.slice(0, 12).map((offer) => (
                            <div key={offer.id} className="bg-white rounded-lg border border-slate-200/90 p-5 flex flex-col justify-between hover:border-[#0F8B6D] hover:shadow-sm transition">
                                <div>
                                    <Link href={`/offers/${offer.slug}`} className={`aspect-square w-full rounded-md border border-slate-100 flex flex-col items-center justify-center p-4 mb-4 relative ${offer.image_url ? 'bg-white' : 'bg-gradient-to-br from-[#F7FAF9] to-[#E8F6F2]'}`}>
                                        <span className="absolute top-2.5 right-2.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                            Partner Pick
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
                                    <h3 className="font-display font-bold text-lg text-[#0D2B24] leading-snug mb-1.5">
                                        <Link href={`/offers/${offer.slug}`} className="hover:text-[#0F8B6D]">{offer.title}</Link>
                                    </h3>
                                    <p className="text-xs text-slate-600 line-clamp-2">{offer.editorial_summary}</p>
                                </div>
                                <div className="mt-5 pt-3 border-t border-slate-100 space-y-2.5">
                                    <div className="text-xs font-semibold text-[#0D2B24]">Check price at {offer.provider.name}</div>
                                    <a
                                        href={`/go/offer/${offer.slug}`}
                                        target="_blank"
                                        rel="sponsored noopener noreferrer"
                                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md border border-[#0F8B6D] text-[#0F8B6D] hover:bg-[#0F8B6D] hover:text-white text-xs font-semibold transition"
                                    >
                                        View on {offer.provider.name} <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-4 text-center">
                        <Link
                            href="/health-store"
                            className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white font-semibold text-sm sm:text-base shadow-xs transition"
                        >
                            More Products <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </section>
            )}

            {/* 2-Column Promo Split Banners matching referral middle */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid md:grid-cols-2 gap-6">
                <div className="rounded-lg bg-[#E8F6F2] border border-[#0F8B6D]/15 p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0F8B6D]">For Pharma Companies</span>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B24]">
                            Automate Field DCRs &amp; Expenses
                        </h3>
                        <p className="text-sm text-slate-600 max-w-md">
                            Built for 5–50 MR regional pharma teams. Replace WhatsApp/Excel chaos starting at ₹999/mo.
                        </p>
                    </div>
                    <div>
                        <Link href="/solutions/pharma" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F3E] text-white text-sm font-semibold hover:bg-[#083B2E] transition">
                            Explore Automation <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0F8B6D]">Digital Templates</span>
                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B24]">
                            Visual-Aid &amp; DCR Starter Kits
                        </h3>
                        <p className="text-sm text-slate-600 max-w-md">
                            Instant, licensed downloads for pharma marketing decks, onboarding SOPs, and reporting sheets.
                        </p>
                    </div>
                    <div>
                        <Link href="/marketplace" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F8B6D] text-white text-sm font-semibold hover:bg-[#0B6E56] transition">
                            Browse Marketplace <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* 6-Division Ecosystem Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-end justify-between mb-7">
                    <div>
                        <h2 className="font-display text-3xl font-bold text-[#0D2B24]">HealthcareMall Ecosystem</h2>
                        <p className="text-sm text-slate-500 mt-1">Six integrated divisions serving healthcare businesses &amp; consumers.</p>
                    </div>
                    <Link href="/pricing" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                        View Plans &rarr;
                    </Link>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
                    {[
                        { icon: FileSpreadsheet, title: 'HCM Automation', desc: 'Tour plans, mobile-first DCRs, duplicate-guarded expenses & territory targets.', meta: 'SAAS SUBSCRIPTIONS', href: '/solutions/pharma' },
                        { icon: Store, title: 'HCM Marketplace', desc: 'Original visual-aid layouts, DCR spreadsheet kits & MR onboarding decks.', meta: 'DIGITAL PRODUCTS', href: '/marketplace' },
                        { icon: Building2, title: 'HCM Connect', desc: 'Searchable B2B directory for PCD franchise firms & third-party manufacturers.', meta: 'B2B MEMBERSHIPS', href: '/directory' },
                        { icon: Sparkles, title: 'HCM Affiliate', desc: 'Curated OTC & wellness discovery with transparent merchant disclosures.', meta: 'PARTNER COMMISSIONS', href: '/health-store' },
                        { icon: ShoppingBag, title: 'HCM Own Brands', desc: 'Compliance-cleared wellness & personal-care SKUs with FEFO batch tracking.', meta: 'PRODUCT SALES MARGIN', href: '/our-brands' },
                        { icon: BookOpen, title: 'HCM Resources', desc: 'Reviewed pharmaceutical awareness, medicine education & B2B guides.', meta: 'CONTENT & LEADS', href: '/resources' },
                    ].map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className="bg-white rounded-lg border border-slate-200/90 p-6 hover:border-[#0F8B6D] hover:shadow-sm transition group"
                        >
                            <span className="w-11 h-11 rounded-xl bg-[#E8F6F2] text-[#0F8B6D] flex items-center justify-center mb-4 group-hover:bg-[#0F8B6D] group-hover:text-white transition">
                                <item.icon className="w-5 h-5" />
                            </span>
                            <h3 className="font-display font-bold text-xl text-[#0D2B24] mb-1.5">{item.title}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed mb-3">{item.desc}</p>
                            <div className="text-[11px] font-bold tracking-wider text-[#0F8B6D] uppercase">
                                {item.meta} &rarr;
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Digital Marketplace Highlight */}
            {featuredProducts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="flex items-end justify-between mb-6">
                        <h2 className="font-display text-2xl font-bold text-[#0D2B24]">Digital Kits for Pharma Teams</h2>
                        <Link href="/marketplace" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                            Browse All &rarr;
                        </Link>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {featuredProducts.map((p) => (
                            <Link
                                key={p.id}
                                href={`/products/${p.slug}`}
                                className="bg-white rounded-lg border border-slate-200/90 p-5 flex flex-col justify-between hover:border-[#0F8B6D] transition"
                            >
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#E8F6F2] text-[#0F8B6D]">
                                        {p.category}
                                    </span>
                                    <h3 className="font-display font-bold text-lg text-[#0D2B24] mt-3 mb-1.5">{p.title}</h3>
                                    <p className="text-xs text-slate-500 line-clamp-2">{p.summary}</p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-xs text-slate-500">v{p.version_label}</span>
                                    <span className="font-bold text-base text-[#0D2B24]">₹{(p.price_paise / 100).toLocaleString('en-IN')}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Resources */}
            {featuredPosts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="flex items-end justify-between mb-6">
                        <h2 className="font-display text-2xl font-bold text-[#0D2B24]">HCM Resources</h2>
                        <Link href="/resources" className="text-sm font-semibold text-[#0F8B6D] hover:underline">
                            All articles &rarr;
                        </Link>
                    </div>
                    <div className="grid md:grid-cols-3 gap-5">
                        {featuredPosts.map((post) => (
                            <article key={post.id} className="bg-white rounded-lg border border-slate-200/90 p-5 flex flex-col justify-between">
                                <div>
                                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F6F2] text-[#0F8B6D] mb-2.5">
                                        {post.category_name ?? 'Resources'}
                                    </span>
                                    <h3 className="font-display font-bold text-lg mb-1.5">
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
