import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

interface Props {
    orders: Array<{ id: number; public_id: string; status: string; total_paise: number; invoice_number: string | null }>;
    entitlements: Array<{
        id: number;
        access_state: string;
        download_count: number;
        max_downloads: number;
        product: { title: string; version_label: string; license_name: string };
    }>;
    listings: Array<{ id: number; company_name: string; status: string; tier: string }>;
    privacyRequests: Array<{ id: number; request_type: string; status: string }>;
}

export default function AccountIndex({ orders, entitlements, listings, privacyRequests }: Props) {
    const { auth } = usePage<{ auth: { user: { mfa_enabled?: boolean } | null } }>().props;
    const mfaEnabled = Boolean(auth.user?.mfa_enabled);
    const listingForm = useForm({
        company_name: '',
        category: 'pcd_franchise',
        city: '',
        state: '',
        business_email: '',
        description: '',
    });

    const privacyForm = useForm({
        request_type: 'access',
        details: '',
    });

    return (
        <PublicLayout>
            <Head title="My Account" />
            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">My Account</h1>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => router.post(mfaEnabled ? '/account/mfa/disable' : '/account/mfa/enable')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                                mfaEnabled ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-[#123440] text-white'
                            }`}
                        >
                            {mfaEnabled ? 'MFA Enabled (Disable)' : 'Enable Authenticator MFA'}
                        </button>
                        <Link href="/logout" method="post" as="button" className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold">
                            Sign Out
                        </Link>
                    </div>
                </div>

                {/* Downloads */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                    <h2 className="font-bold text-lg">Digital Downloads &amp; Entitlements</h2>
                    {entitlements.length === 0 ? (
                        <p className="text-sm text-slate-500">No active downloads yet. Browse the <Link href="/marketplace" className="text-[#087E83] underline">Marketplace</Link>.</p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {entitlements.map((e) => (
                                <div key={e.id} className="py-3 flex flex-wrap items-center justify-between gap-4 text-sm">
                                    <div>
                                        <div className="font-semibold">{e.product.title} (v{e.product.version_label})</div>
                                        <div className="text-xs text-slate-500">
                                            {e.product.license_name} · Downloads: {e.download_count}/{e.max_downloads} · State: {e.access_state}
                                        </div>
                                    </div>
                                    {e.access_state === 'active' && (
                                        <a
                                            href={`/account/downloads/${e.id}`}
                                            className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-xs font-semibold"
                                        >
                                            Download File
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Orders */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                    <h2 className="font-bold text-lg">Orders &amp; Invoices</h2>
                    {orders.length === 0 ? (
                        <p className="text-sm text-slate-500">No orders placed yet.</p>
                    ) : (
                        <div className="divide-y divide-slate-100 text-sm">
                            {orders.map((o) => (
                                <div key={o.id} className="py-2.5 flex justify-between">
                                    <span>Order {o.public_id} {o.invoice_number ? `(${o.invoice_number})` : ''}</span>
                                    <span className="font-semibold uppercase text-xs">{o.status} · ₹{(o.total_paise / 100).toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Directory Application + Privacy Request */}
                <div className="grid md:grid-cols-2 gap-6">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            listingForm.post('/account/listings', { onSuccess: () => listingForm.reset() });
                        }}
                        className="bg-white rounded-xl border border-slate-200 p-6 space-y-3"
                    >
                        <h2 className="font-bold text-lg">Apply for HCM Connect Listing</h2>
                        <input type="text" placeholder="Company Name" value={listingForm.data.company_name} onChange={(e) => listingForm.setData('company_name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        <div className="grid grid-cols-2 gap-2">
                            <input type="text" placeholder="City" value={listingForm.data.city} onChange={(e) => listingForm.setData('city', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                            <input type="text" placeholder="State" value={listingForm.data.state} onChange={(e) => listingForm.setData('state', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        </div>
                        <input type="email" placeholder="Business Email" value={listingForm.data.business_email} onChange={(e) => listingForm.setData('business_email', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        <textarea rows={3} placeholder="Company overview (min 20 chars)..." value={listingForm.data.description} onChange={(e) => listingForm.setData('description', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        <button type="submit" disabled={listingForm.processing} className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-xs font-semibold">
                            Submit for Review
                        </button>
                        {listings.length > 0 && (
                            <div className="pt-2 text-xs text-slate-600">
                                Your listings: {listings.map((l) => `${l.company_name} (${l.status})`).join(', ')}
                            </div>
                        )}
                    </form>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            privacyForm.post('/account/privacy-requests', { onSuccess: () => privacyForm.reset('details') });
                        }}
                        className="bg-white rounded-xl border border-slate-200 p-6 space-y-3"
                    >
                        <h2 className="font-bold text-lg">DPDP Privacy Requests</h2>
                        <select value={privacyForm.data.request_type} onChange={(e) => privacyForm.setData('request_type', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="access">Data Access Request</option>
                            <option value="correction">Data Correction Request</option>
                            <option value="deletion">Account / Data Deletion Request</option>
                        </select>
                        <textarea rows={3} placeholder="Details..." value={privacyForm.data.details} onChange={(e) => privacyForm.setData('details', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                        <button type="submit" disabled={privacyForm.processing} className="px-4 py-2 rounded-lg bg-[#123440] text-white text-xs font-semibold">
                            Submit Privacy Request
                        </button>
                        {privacyRequests.length > 0 && (
                            <div className="pt-2 text-xs text-slate-600">
                                Logged requests: {privacyRequests.map((r) => `${r.request_type} (${r.status})`).join(', ')}
                            </div>
                        )}
                    </form>
                </div>
            </section>
        </PublicLayout>
    );
}
