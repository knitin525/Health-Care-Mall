import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    BarChart3,
    Building2,
    FileText,
    Flag,
    LayoutDashboard,
    LogOut,
    PackageCheck,
    ShieldAlert,
    ShoppingBag,
    Sparkles,
    Store,
} from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

interface Props {
    metrics: {
        tenants_count: number;
        paid_orders_count: number;
        saas_mrr_paise: number;
        digital_net_sales_paise: number;
        directory_annual_cash_paise: number;
        affiliate_estimated_paise: number;
        affiliate_confirmed_paise: number;
        own_brand_net_paise: number;
        pending_listings_count: number;
        draft_posts_count: number;
        new_leads_count: number;
        expiring_lots_count: number;
        active_recalls_count: number;
    };
    featureFlags: Array<{ id: number; key: string; is_enabled: boolean | number; description: string | null }>;
    tenants: Array<{ id: number; slug: string; legal_name: string; status: string; active_subscription?: { plan?: { name: string; seat_limit: number; price_paise: number } } | null }>;
    digitalProducts: Array<{ id: number; title: string; category: string; price_paise: number; status: string; version_label: string }>;
    affiliateProviders: Array<{ id: number; code: string; name: string; allowed_domain: string; is_enabled: boolean }>;
    affiliateOffers: Array<{ id: number; slug: string; title: string; category: string; status: string; provider?: { name: string } }>;
    affiliateReportRows: Array<{ id: number; external_row_key: string; report_date: string; estimated_commission_paise: number; confirmed_commission_paise: number; payout_status: string; provider?: { name: string } }>;
    physicalSkus: Array<{ id: number; sku: string; title: string; category: string; compliance_status: string; sale_price_paise: number; brand?: { name: string } }>;
    inventoryLots: Array<{ id: number; batch_number: string; expires_on: string; qa_status: string; qty_available: number; qty_reserved: number; sku?: { sku: string; title: string }; warehouse?: { code: string } }>;
    physicalOrders: Array<{ id: number; public_id: string; quantity: number; total_paise: number; status: string; sku?: { sku: string; title: string }; lot?: { batch_number: string } }>;
    physicalReturns: Array<{ id: number; reason: string; status: string; qa_disposition: string; refund_paise: number; order?: { public_id: string } }>;
    listings: Array<{ id: number; company_name: string; status: string; tier: string; city: string }>;
    posts: Array<{ id: number; title: string; status: string; body: string | null }>;
    auditEvents: Array<{ id: number; action: string; tenant_id: number | null; created_at: string }>;
}

type Section = 'overview' | 'flags' | 'affiliate' | 'own_brands' | 'digital' | 'directory_cms' | 'tenants_audit';

export default function AdminDashboard(props: Props) {
    const { metrics, featureFlags, tenants, digitalProducts, affiliateProviders, affiliateOffers, affiliateReportRows, physicalSkus, inventoryLots, physicalOrders, physicalReturns, listings, posts, auditEvents } = props;
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const [section, setSection] = useState<Section>('overview');

    const digitalForm = useForm({ title: '', category: 'Reporting Templates', summary: '', price_inr: '399', license_name: 'Single-Company Commercial License', rights_evidence: 'First-party HealthcareMall asset' });
    const providerForm = useForm({ code: '', name: '', allowed_domain: '', tracking_id: '', disclosure_text: 'As an Amazon Associate I earn from qualifying purchases.' });
    const offerForm = useForm({ provider_id: affiliateProviders[0]?.id ? String(affiliateProviders[0].id) : '', external_asin_or_id: '', category: 'Vitamins', title: '', editorial_summary: '', special_url: '', status: 'approved' });
    const reportForm = useForm({ provider_id: affiliateProviders[0]?.id ? String(affiliateProviders[0].id) : '', csv_text: "external_row_key,report_date,estimated_inr,confirmed_inr,payout_status\nROW-DEMO-01,2026-12-25,180,180,confirmed" });
    const skuForm = useForm({ brand_name: 'HCM Wellness', sku: '', title: '', category: 'personal_care', manufacturer_name: '', legal_seller_name: '', licence_number: '', pack_size: '100ml', ingredients_or_specs: '', warnings: 'For external use only.', mrp_inr: '399', sale_price_inr: '299' });
    const lotForm = useForm({ physical_sku_id: physicalSkus[0]?.id ? String(physicalSkus[0].id) : '', warehouse_code: 'WH-CHD', warehouse_name: 'Chandigarh Hub', batch_number: '', expires_on: '2027-12-31', quantity: '50' });

    const nav: Array<{ id: Section; label: string; icon: typeof LayoutDashboard }> = [
        { id: 'overview', label: 'Overview & Finance', icon: BarChart3 },
        { id: 'flags', label: 'Feature Flags', icon: Flag },
        { id: 'affiliate', label: 'HCM Affiliate', icon: Sparkles },
        { id: 'own_brands', label: 'Own Brands & Lots', icon: PackageCheck },
        { id: 'digital', label: 'Digital Marketplace', icon: Store },
        { id: 'directory_cms', label: 'Directory & CMS', icon: FileText },
        { id: 'tenants_audit', label: 'Tenants & Audit', icon: Building2 },
    ];

    const inr = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#F7FAF9] text-[#0D2B24]">
            <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between shrink-0">
                <div>
                    <div className="p-5 border-b border-slate-100">
                        <BrandLogo href="/" subtitle="Super Admin" size="sm" />
                    </div>
                    <nav className="p-3 space-y-1">
                        {nav.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setSection(item.id)}
                                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                                    section === item.id ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <item.icon className="w-4 h-4" />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="p-4 border-t border-slate-100 text-xs flex items-center justify-between">
                    <Link href="/" className="font-semibold text-[#0F8B6D] hover:underline">Public Site</Link>
                    <Link href="/logout" method="post" as="button" className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600">
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </Link>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                <Head title="Unified Super Admin — HealthcareMall.in" />
                {flash?.success && <div className="bg-[#E8F6F2] border-b border-[#0F8B6D]/25 px-6 py-3 text-sm font-medium">{flash.success}</div>}
                {flash?.error && <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-6 py-3 text-sm font-medium">{flash.error}</div>}

                <main className="p-6 lg:p-8 space-y-6">
                    {section === 'overview' && (
                        <>
                            <div>
                                <h1 className="font-display text-2xl font-bold">Unified Platform Overview (Separated Streams)</h1>
                                <p className="text-xs text-slate-500">All totals are reconciled from underlying transaction tables; merchant affiliate gross sales are never counted as platform turnover.</p>
                            </div>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                {[
                                    ['SaaS MRR', inr(metrics.saas_mrr_paise), `${metrics.tenants_count} tenant(s)`],
                                    ['Digital Net Sales', inr(metrics.digital_net_sales_paise), `${metrics.paid_orders_count} paid order(s)`],
                                    ['Directory Annual', inr(metrics.directory_annual_cash_paise), `${metrics.pending_listings_count} pending review`],
                                    ['Affiliate Confirmed', inr(metrics.affiliate_confirmed_paise), `Est: ${inr(metrics.affiliate_estimated_paise)}`],
                                    ['Own-Brand Net', inr(metrics.own_brand_net_paise), `${metrics.active_recalls_count} active recall(s)`],
                                ].map(([label, val, sub]) => (
                                    <div key={String(label)} className="bg-white rounded-2xl border border-slate-200 p-4">
                                        <div className="text-xs text-slate-500 font-semibold uppercase">{label}</div>
                                        <div className="text-2xl font-bold mt-1">{val}</div>
                                        <div className="text-xs text-[#0F8B6D] mt-1">{sub}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
                                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                                    <div className="text-xs"><strong>{metrics.expiring_lots_count}</strong> lot(s) expiring within 60 days</div>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
                                    <ShieldAlert className="w-5 h-5 text-rose-600" />
                                    <div className="text-xs"><strong>{metrics.active_recalls_count}</strong> active recall freeze(s)</div>
                                </div>
                                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
                                    <ShoppingBag className="w-5 h-5 text-[#0F8B6D]" />
                                    <div className="text-xs"><strong>{metrics.draft_posts_count}</strong> CMS draft(s) · <strong>{metrics.new_leads_count}</strong> new lead(s)</div>
                                </div>
                            </div>
                        </>
                    )}

                    {section === 'flags' && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                            <h2 className="font-display text-xl font-bold">Channel Feature Flags (Kill-Switches)</h2>
                            <div className="divide-y divide-slate-100">
                                {featureFlags.map((f) => (
                                    <div key={f.id} className="py-3 flex items-center justify-between">
                                        <div>
                                            <div className="font-mono text-sm font-bold">{f.key}</div>
                                            <div className="text-xs text-slate-500">{f.description}</div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/admin/feature-flags/${f.id}/toggle`)}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                                                f.is_enabled ? 'bg-[#0F8B6D] text-white' : 'bg-slate-200 text-slate-700'
                                            }`}
                                        >
                                            {f.is_enabled ? 'ENABLED (Disable)' : 'DISABLED (Enable)'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {section === 'affiliate' && (
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                                <h2 className="font-display text-xl font-bold">Affiliate Providers</h2>
                                <form onSubmit={(e) => { e.preventDefault(); providerForm.post('/admin/affiliate/providers', { onSuccess: () => providerForm.reset() }); }} className="grid sm:grid-cols-5 gap-2">
                                    <input type="text" placeholder="Code (e.g. flipkart)" value={providerForm.data.code} onChange={(e) => providerForm.setData('code', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <input type="text" placeholder="Name" value={providerForm.data.name} onChange={(e) => providerForm.setData('name', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <input type="text" placeholder="Allowed domain (amazon.in)" value={providerForm.data.allowed_domain} onChange={(e) => providerForm.setData('allowed_domain', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <input type="text" placeholder="Tracking ID" value={providerForm.data.tracking_id} onChange={(e) => providerForm.setData('tracking_id', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                                    <button type="submit" className="rounded-lg bg-[#0F8B6D] text-white text-xs font-semibold px-3 py-2">Add Provider</button>
                                </form>
                                <div className="divide-y divide-slate-100 text-sm">
                                    {affiliateProviders.map((p) => (
                                        <div key={p.id} className="py-2.5 flex items-center justify-between">
                                            <div><strong>{p.name}</strong> <span className="text-xs text-slate-500">({p.allowed_domain})</span></div>
                                            <button type="button" onClick={() => router.post(`/admin/affiliate/providers/${p.id}/toggle`)} className={`px-3 py-1 rounded text-xs font-semibold ${p.is_enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                                                {p.is_enabled ? 'Enabled' : 'Disabled'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <form onSubmit={(e) => { e.preventDefault(); offerForm.post('/admin/affiliate/offers', { onSuccess: () => offerForm.reset('title', 'external_asin_or_id', 'editorial_summary', 'special_url') }); }} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                    <h3 className="font-bold">Add Affiliate Offer</h3>
                                    <select value={offerForm.data.provider_id} onChange={(e) => offerForm.setData('provider_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required>
                                        {affiliateProviders.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input type="text" placeholder="ASIN / External ID" value={offerForm.data.external_asin_or_id} onChange={(e) => offerForm.setData('external_asin_or_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <input type="text" placeholder="Title" value={offerForm.data.title} onChange={(e) => offerForm.setData('title', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <input type="url" placeholder="Special URL (must match provider domain)" value={offerForm.data.special_url} onChange={(e) => offerForm.setData('special_url', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <textarea rows={2} placeholder="Editorial summary" value={offerForm.data.editorial_summary} onChange={(e) => offerForm.setData('editorial_summary', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F8B6D] text-white text-xs font-semibold">Save Offer ({affiliateOffers.length} total)</button>
                                </form>

                                <form onSubmit={(e) => { e.preventDefault(); reportForm.post('/admin/affiliate/reports/import'); }} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                    <h3 className="font-bold">Import Partner Commission CSV (Idempotent)</h3>
                                    <select value={reportForm.data.provider_id} onChange={(e) => reportForm.setData('provider_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required>
                                        {affiliateProviders.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <textarea rows={4} value={reportForm.data.csv_text} onChange={(e) => reportForm.setData('csv_text', e.target.value)} className="w-full rounded-lg border border-slate-300 p-2 font-mono text-xs" />
                                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#0D2B24] text-white text-xs font-semibold">Import Report Rows ({affiliateReportRows.length} stored)</button>
                                </form>
                            </div>
                        </div>
                    )}

                    {section === 'own_brands' && (
                        <div className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <form onSubmit={(e) => { e.preventDefault(); skuForm.post('/admin/own-brands/skus', { onSuccess: () => skuForm.reset('sku', 'title', 'ingredients_or_specs') }); }} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                    <h3 className="font-bold">Submit Physical SKU Dossier</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input type="text" placeholder="SKU (HCM-01)" value={skuForm.data.sku} onChange={(e) => skuForm.setData('sku', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                        <input type="text" placeholder="Title" value={skuForm.data.title} onChange={(e) => skuForm.setData('title', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                        <input type="text" placeholder="Manufacturer" value={skuForm.data.manufacturer_name} onChange={(e) => skuForm.setData('manufacturer_name', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                        <input type="text" placeholder="Legal Seller" value={skuForm.data.legal_seller_name} onChange={(e) => skuForm.setData('legal_seller_name', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    </div>
                                    <input type="text" placeholder="Ingredients / Specs" value={skuForm.data.ingredients_or_specs} onChange={(e) => skuForm.setData('ingredients_or_specs', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#0F8B6D] text-white text-xs font-semibold">Submit SKU for Review</button>
                                </form>

                                <form onSubmit={(e) => { e.preventDefault(); lotForm.post('/admin/own-brands/lots', { onSuccess: () => lotForm.reset('batch_number') }); }} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                    <h3 className="font-bold">Intake Inventory Lot (Quarantine)</h3>
                                    <select value={lotForm.data.physical_sku_id} onChange={(e) => lotForm.setData('physical_sku_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" required>
                                        <option value="">Select SKU...</option>
                                        {physicalSkus.map((s) => <option key={s.id} value={s.id}>{s.sku} — {s.title}</option>)}
                                    </select>
                                    <div className="grid grid-cols-3 gap-2">
                                        <input type="text" placeholder="Batch #" value={lotForm.data.batch_number} onChange={(e) => lotForm.setData('batch_number', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                        <input type="date" value={lotForm.data.expires_on} onChange={(e) => lotForm.setData('expires_on', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                        <input type="number" min="1" value={lotForm.data.quantity} onChange={(e) => lotForm.setData('quantity', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                    </div>
                                    <button type="submit" className="px-4 py-2 rounded-lg bg-[#0D2B24] text-white text-xs font-semibold">Receive Lot</button>
                                </form>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                <h3 className="font-bold">SKU Compliance Queue &amp; Inventory Lots</h3>
                                <div className="divide-y divide-slate-100 text-xs">
                                    {physicalSkus.map((s) => (
                                        <div key={s.id} className="py-2.5 flex items-center justify-between">
                                            <div><strong>{s.sku}</strong> — {s.title} <span className="text-slate-500">({s.compliance_status})</span></div>
                                            <div className="flex gap-2">
                                                <button type="button" onClick={() => router.post(`/admin/own-brands/skus/${s.id}/review`, { compliance_status: 'approved' })} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">Approve</button>
                                                <button type="button" onClick={() => router.post(`/admin/own-brands/skus/${s.id}/review`, { compliance_status: 'blocked' })} className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold">Block</button>
                                            </div>
                                        </div>
                                    ))}
                                    {inventoryLots.map((l) => (
                                        <div key={l.id} className="py-2.5 flex items-center justify-between">
                                            <div>Lot <strong>{l.batch_number}</strong> ({l.sku?.sku}) · Exp: {l.expires_on} · Avail: {l.qty_available} · QA: <strong>{l.qa_status}</strong></div>
                                            <div className="flex gap-2">
                                                {l.qa_status === 'quarantine' && (
                                                    <button type="button" onClick={() => router.post(`/admin/own-brands/lots/${l.id}/release`)} className="px-2.5 py-1 rounded bg-[#0F8B6D] text-white font-semibold">QA Release</button>
                                                )}
                                                {l.qa_status !== 'recalled' && (
                                                    <button type="button" onClick={() => { const reason = window.prompt('Recall reason:'); if (reason) router.post(`/admin/own-brands/lots/${l.id}/recall`, { reason }); }} className="px-2.5 py-1 rounded bg-rose-700 text-white font-semibold">Recall Freeze</button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {(physicalOrders.length > 0 || physicalReturns.length > 0) && (
                                    <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                                        Orders: {physicalOrders.length} · Returns: {physicalReturns.length}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {section === 'digital' && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                            <h2 className="font-display text-xl font-bold">Digital Marketplace Products</h2>
                            <form onSubmit={(e) => { e.preventDefault(); digitalForm.post('/admin/digital-products', { onSuccess: () => digitalForm.reset('title', 'summary') }); }} className="grid sm:grid-cols-5 gap-2">
                                <input type="text" placeholder="Title" value={digitalForm.data.title} onChange={(e) => digitalForm.setData('title', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                <input type="text" placeholder="Category" value={digitalForm.data.category} onChange={(e) => digitalForm.setData('category', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                <input type="text" placeholder="Summary" value={digitalForm.data.summary} onChange={(e) => digitalForm.setData('summary', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                <input type="number" placeholder="Price INR" value={digitalForm.data.price_inr} onChange={(e) => digitalForm.setData('price_inr', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs" required />
                                <button type="submit" className="rounded-lg bg-[#0F8B6D] text-white text-xs font-semibold px-3 py-2">Publish Product</button>
                            </form>
                            <div className="divide-y divide-slate-100 text-sm">
                                {digitalProducts.map((p) => (
                                    <div key={p.id} className="py-2.5 flex items-center justify-between">
                                        <div><strong>{p.title}</strong> <span className="text-xs text-slate-500">({p.category} · {inr(p.price_paise)} · {p.status})</span></div>
                                        <button type="button" onClick={() => router.post(`/admin/digital-products/${p.id}/archive`)} className="px-3 py-1 rounded border border-slate-300 text-xs font-semibold">
                                            {p.status === 'archived' ? 'Restore' : 'Archive'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {section === 'directory_cms' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                <h2 className="font-bold text-lg">Directory Moderation Queue</h2>
                                <div className="divide-y divide-slate-100 text-sm">
                                    {listings.map((l) => (
                                        <div key={l.id} className="py-2.5 flex items-center justify-between gap-2">
                                            <div><strong>{l.company_name}</strong> <span className="text-xs text-slate-500">({l.city} · {l.status})</span></div>
                                            <div className="flex gap-1.5">
                                                <button type="button" onClick={() => router.post(`/admin/listings/${l.id}/review`, { status: 'approved', tier: 'verified', verified_scope: 'Business registration & contact checked' })} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-semibold">Approve</button>
                                                <button type="button" onClick={() => router.post(`/admin/listings/${l.id}/review`, { status: 'rejected', tier: l.tier })} className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold">Reject</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                <h2 className="font-bold text-lg">CMS Articles &amp; Legacy Drafts</h2>
                                <div className="divide-y divide-slate-100 text-sm">
                                    {posts.map((p) => (
                                        <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                                            <div>
                                                <div className="font-medium">{p.title}</div>
                                                <div className="text-xs text-slate-500">Status: {p.status} {!p.body ? '(Awaiting recovered body)' : ''}</div>
                                            </div>
                                            {p.status !== 'published' && p.body && (
                                                <button type="button" onClick={() => router.post(`/admin/posts/${p.id}/publish`)} className="px-3 py-1 rounded bg-[#0F8B6D] text-white text-xs font-semibold">Publish</button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {section === 'tenants_audit' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                                <h2 className="font-bold text-lg">Subscribed Pharma Tenants</h2>
                                <div className="divide-y divide-slate-100 text-sm">
                                    {tenants.map((t) => (
                                        <div key={t.id} className="py-2.5 flex justify-between">
                                            <span><strong>{t.legal_name}</strong> ({t.slug})</span>
                                            <span className="text-xs text-[#0F8B6D] font-semibold">{t.active_subscription?.plan?.name ?? 'No Plan'} · {t.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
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
                    )}
                </main>
            </div>
        </div>
    );
}
