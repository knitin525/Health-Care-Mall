import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileSpreadsheet, ShieldCheck, Store } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface Post {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    read_minutes: number;
    category_name: string | null;
}

export default function Home({ featuredPosts }: { featuredPosts: Post[] }) {
    return (
        <PublicLayout>
            <Head title="The Digital Operating System for Healthcare Businesses" />

            {/* Hero */}
            <section className="bg-[#123440] text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 space-y-6">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#4dd4d9] text-xs font-semibold tracking-wide uppercase">
                            Built for Indian Pharma &amp; Healthcare Businesses
                        </span>
                        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
                            Run your pharma business with clarity.
                        </h1>
                        <p className="text-lg text-slate-200 max-w-2xl leading-relaxed">
                            Replace fragmented WhatsApp and Excel reporting with daily field-force visibility, verified B2B supplier discovery, and ready-to-use healthcare business templates.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-2">
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#087E83] hover:bg-[#066367] text-white font-semibold transition"
                            >
                                Book a Demo <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                href="/solutions/pharma"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white font-semibold transition"
                            >
                                Explore Software
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-5 bg-white/5 border border-white/15 rounded-2xl p-6 space-y-4">
                        <div className="text-sm font-semibold text-[#4dd4d9] uppercase tracking-wider">Four Integrated Divisions</div>
                        <div className="space-y-3 text-sm">
                            <div className="p-3.5 rounded-xl bg-white/10">
                                <div className="font-semibold text-white">HCM Automation</div>
                                <div className="text-slate-300 mt-0.5">Tour plans, Daily Call Reports (DCR), expense approvals &amp; targets for 5–50 MR teams.</div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white/10">
                                <div className="font-semibold text-white">HCM Marketplace</div>
                                <div className="text-slate-300 mt-0.5">Original pharma visual-aid layouts, DCR kits &amp; training decks.</div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white/10">
                                <div className="font-semibold text-white">HCM Connect</div>
                                <div className="text-slate-300 mt-0.5">Verified PCD franchise, third-party manufacturing &amp; distributor directory.</div>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white/10">
                                <div className="font-semibold text-white">HCM Resources</div>
                                <div className="text-slate-300 mt-0.5">Pharmaceutical awareness &amp; operational guides founded by Mr. Nishant Sharma.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Value Pillars */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid md:grid-cols-4 gap-6">
                    {[
                        { icon: ClipboardCheck, title: 'Daily Call Reports', desc: 'Mobile-first MR call entry with draft, submit, return, and revision audit trail.' },
                        { icon: FileSpreadsheet, title: 'Expense & Targets', desc: 'Duplicate-guarded claims, manager & finance settlement queue, and territory attainment.' },
                        { icon: Store, title: 'Digital Asset Store', desc: 'Instant licensed downloads for visual-aid packs, Excel kits, and onboarding decks.' },
                        { icon: ShieldCheck, title: 'Tenant Isolation', desc: 'Strict company workspace separation, role-based access, and DPDP-ready consent.' },
                    ].map((item) => (
                        <div key={item.title} className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
                            <item.icon className="w-7 h-7 text-[#087E83] mb-3" />
                            <h3 className="font-semibold text-base mb-1.5">{item.title}</h3>
                            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Featured Resources */}
            {featuredPosts.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold">Latest from HCM Resources</h2>
                            <p className="text-sm text-slate-600 mt-1">Reviewed pharmaceutical education and operational insights.</p>
                        </div>
                        <Link href="/resources" className="text-sm font-semibold text-[#087E83] hover:underline">
                            View all resources &rarr;
                        </Link>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                        {featuredPosts.map((post) => (
                            <article key={post.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
                                <div>
                                    <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f4f4] text-[#087E83] mb-3">
                                        {post.category_name ?? 'Resources'}
                                    </span>
                                    <h3 className="font-bold text-lg mb-2">
                                        <Link href={`/resources/${post.slug}`} className="hover:text-[#087E83]">
                                            {post.title}
                                        </Link>
                                    </h3>
                                    <p className="text-sm text-slate-600">{post.excerpt}</p>
                                </div>
                                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                                    <span>{post.read_minutes} min read</span>
                                    <span className="inline-flex items-center gap-1 text-[#087E83] font-medium">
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
