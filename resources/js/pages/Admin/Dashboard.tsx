import { Head, Link, router } from '@inertiajs/react';

interface Props {
    metrics: {
        tenants_count: number;
        paid_orders_count: number;
        paid_revenue_paise: number;
        pending_listings_count: number;
        draft_posts_count: number;
        new_leads_count: number;
    };
    listings: Array<{ id: number; company_name: string; status: string; tier: string; city: string }>;
    posts: Array<{ id: number; title: string; status: string; body: string | null }>;
    auditEvents: Array<{ id: number; action: string; tenant_id: number | null; created_at: string }>;
}

export default function AdminDashboard({ metrics, listings, posts, auditEvents }: Props) {
    return (
        <div className="min-h-screen bg-[#F4F8FA] text-[#123440]">
            <header className="bg-[#123440] text-white px-6 py-4 flex items-center justify-between">
                <div className="font-bold text-lg">HealthcareMall Platform Admin</div>
                <div className="flex items-center gap-4 text-xs">
                    <Link href="/" className="hover:underline">Public Site</Link>
                    <Link href="/logout" method="post" as="button" className="hover:underline">Sign Out</Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6 space-y-8">
                <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        ['Tenants', metrics.tenants_count],
                        ['Paid Orders', metrics.paid_orders_count],
                        ['Paid Revenue', `₹${(metrics.paid_revenue_paise / 100).toLocaleString('en-IN')}`],
                        ['Pending Listings', metrics.pending_listings_count],
                        ['Draft Posts', metrics.draft_posts_count],
                        ['New Leads', metrics.new_leads_count],
                    ].map(([label, val]) => (
                        <div key={String(label)} className="bg-white rounded-xl border border-slate-200 p-4">
                            <div className="text-xs text-slate-500 uppercase font-semibold">{label}</div>
                            <div className="text-xl font-bold mt-1">{val}</div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                    <h2 className="font-bold text-lg">Directory Moderation Queue</h2>
                    <div className="divide-y divide-slate-100 text-sm">
                        {listings.map((l) => (
                            <div key={l.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <span className="font-semibold">{l.company_name}</span>
                                    <span className="text-xs text-slate-500 ml-2">{l.city} · {l.tier} · {l.status}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => router.post(`/admin/listings/${l.id}/review`, { status: 'approved', tier: 'verified', verified_scope: 'Business registration & contact checked' })}
                                        className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-semibold"
                                    >
                                        Approve &amp; Verify
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => router.post(`/admin/listings/${l.id}/review`, { status: 'rejected', tier: l.tier })}
                                        className="px-3 py-1 rounded bg-rose-600 text-white text-xs font-semibold"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                        <h2 className="font-bold text-lg">CMS Articles &amp; Legacy Drafts</h2>
                        <div className="divide-y divide-slate-100 text-sm">
                            {posts.map((p) => (
                                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                                    <div>
                                        <div className="font-medium">{p.title}</div>
                                        <div className="text-xs text-slate-500">Status: {p.status} {!p.body ? '(Awaiting recovered body)' : ''}</div>
                                    </div>
                                    {p.status !== 'published' && p.body && (
                                        <button type="button" onClick={() => router.post(`/admin/posts/${p.id}/publish`)} className="px-3 py-1 rounded bg-[#087E83] text-white text-xs font-semibold">
                                            Publish
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                        <h2 className="font-bold text-lg">Recent Security &amp; Audit Events</h2>
                        <div className="divide-y divide-slate-100 text-xs">
                            {auditEvents.map((ev) => (
                                <div key={ev.id} className="py-2 flex justify-between">
                                    <span className="font-mono font-semibold">{ev.action}</span>
                                    <span className="text-slate-500">Tenant: {ev.tenant_id ?? 'Platform'}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
