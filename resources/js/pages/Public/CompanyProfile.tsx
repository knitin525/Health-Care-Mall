import { Head, Link, useForm } from '@inertiajs/react';
import { BadgeCheck, MapPin } from 'lucide-react';
import PublicLayout from '@/layouts/PublicLayout';

interface ListingDetail {
    slug: string;
    company_name: string;
    category: string;
    city: string;
    state: string;
    website: string | null;
    description: string;
    is_sponsored: boolean;
    is_verified_active: boolean;
    verified_scope: string | null;
    verified_expires_at: string | null;
}

export default function CompanyProfile({ listing }: { listing: ListingDetail }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        sender_name: '',
        sender_email: '',
        sender_company: '',
        business_purpose: '',
        consent_given: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/companies/${listing.slug}/enquiries`, {
            onSuccess: () => reset('sender_name', 'sender_email', 'sender_company', 'business_purpose', 'consent_given'),
        });
    };

    return (
        <PublicLayout>
            <Head title={`${listing.company_name} — HCM Connect`} />
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-12 gap-8">
                <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-8 space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 uppercase">
                            {listing.category.replace(/_/g, ' ')}
                        </span>
                        {listing.is_sponsored && (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-amber-100 text-amber-800">Sponsored</span>
                        )}
                        {listing.is_verified_active && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                                <BadgeCheck className="w-4 h-4" /> Verified Profile
                            </span>
                        )}
                    </div>

                    <h1 className="text-3xl font-bold">{listing.company_name}</h1>
                    <div className="text-sm text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#087E83]" /> {listing.city}, {listing.state}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{listing.description}</p>

                    {listing.is_verified_active && listing.verified_scope && (
                        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                            <div className="font-semibold">Verification Scope (Valid until {listing.verified_expires_at})</div>
                            <div>{listing.verified_scope}</div>
                            <div className="text-[11px] text-emerald-800">
                                Note: Platform verification confirms documented checks only and is not a government license or quality endorsement.
                            </div>
                        </div>
                    )}

                    <Link href="/directory" className="inline-block text-sm font-medium text-[#087E83] hover:underline">
                        &larr; Back to Directory
                    </Link>
                </div>

                <form onSubmit={submit} className="md:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-fit">
                    <h2 className="font-bold text-lg">Send Business Enquiry</h2>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Your Name</label>
                        <input type="text" value={data.sender_name} onChange={(e) => setData('sender_name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        {errors.sender_name && <p className="text-xs text-rose-600 mt-1">{errors.sender_name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Work Email</label>
                        <input type="email" value={data.sender_email} onChange={(e) => setData('sender_email', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Company</label>
                        <input type="text" value={data.sender_company} onChange={(e) => setData('sender_company', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Business Purpose</label>
                        <textarea rows={3} value={data.business_purpose} onChange={(e) => setData('business_purpose', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        {errors.business_purpose && <p className="text-xs text-rose-600 mt-1">{errors.business_purpose}</p>}
                    </div>
                    <label className="flex items-start gap-2 text-xs text-slate-600">
                        <input type="checkbox" checked={data.consent_given} onChange={(e) => setData('consent_given', e.target.checked)} required />
                        <span>I consent to sharing this enquiry exclusively with {listing.company_name}.</span>
                    </label>
                    <button type="submit" disabled={processing} className="w-full py-2.5 rounded-lg bg-[#087E83] text-white font-semibold text-sm">
                        {processing ? 'Sending...' : 'Send Enquiry'}
                    </button>
                </form>
            </section>
        </PublicLayout>
    );
}
