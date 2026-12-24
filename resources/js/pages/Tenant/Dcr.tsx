import { Head, router, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface DcrItem {
    id: number;
    report_date: string;
    status: string;
    version: number;
    return_reason: string | null;
    membership?: { user?: { name: string } };
    call_entries: Array<{
        id: number;
        visit_purpose: string;
        outcome: string;
        approved_material_ref: string | null;
        contact?: { name: string; city: string | null };
    }>;
}

export default function Dcr({
    dcrs,
    contacts,
}: {
    dcrs: DcrItem[];
    contacts: Array<{ id: number; name: string; city: string | null }>;
}) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const canApprove = ['owner', 'manager'].includes(currentMembership.role);

    const { data, setData, post, processing, reset } = useForm({
        report_date: new Date().toISOString().slice(0, 10),
        contact_id: contacts[0]?.id ? String(contacts[0].id) : '',
        visit_purpose: 'Product Detailing',
        approved_material_ref: 'VA-2026-01',
        outcome: 'Positive follow-up scheduled',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/dcrs`, { onSuccess: () => reset('notes') });
    };

    return (
        <TenantLayout>
            <Head title="Daily Call Reports (DCR)" />
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Daily Call Reports (DCR)</h1>

                <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Report Date</label>
                        <input type="date" value={data.report_date} onChange={(e) => setData('report_date', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Contact</label>
                        <select value={data.contact_id} onChange={(e) => setData('contact_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required>
                            <option value="">Select contact...</option>
                            {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Purpose</label>
                        <input type="text" value={data.visit_purpose} onChange={(e) => setData('visit_purpose', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Outcome</label>
                        <input type="text" value={data.outcome} onChange={(e) => setData('outcome', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                        Log Call Entry
                    </button>
                </form>

                <div className="space-y-4">
                    {dcrs.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500 text-center">No DCRs logged yet.</div>
                    ) : dcrs.map((dcr) => (
                        <div key={dcr.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="font-bold">{dcr.report_date}</span>
                                    <span className="text-xs text-slate-500 ml-2">by {dcr.membership?.user?.name} (v{dcr.version})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs uppercase font-semibold px-2.5 py-0.5 rounded-full bg-slate-100">{dcr.status}</span>
                                    {['draft', 'returned'].includes(dcr.status) && (
                                        <button type="button" onClick={() => router.post(`${base}/dcrs/${dcr.id}/submit`)} className="px-3 py-1 rounded bg-[#087E83] text-white text-xs font-semibold">
                                            {dcr.status === 'returned' ? 'Resubmit' : 'Submit'}
                                        </button>
                                    )}
                                    {canApprove && dcr.status === 'submitted' && (
                                        <>
                                            <button type="button" onClick={() => router.post(`${base}/dcrs/${dcr.id}/approve`)} className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-semibold">
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const reason = window.prompt('Return reason (required):');
                                                    if (reason) router.post(`${base}/dcrs/${dcr.id}/return`, { reason });
                                                }}
                                                className="px-3 py-1 rounded bg-amber-600 text-white text-xs font-semibold"
                                            >
                                                Return
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            {dcr.return_reason && <div className="text-xs text-amber-800 bg-amber-50 p-2 rounded">Returned: {dcr.return_reason}</div>}
                            <div className="divide-y divide-slate-100 text-sm">
                                {dcr.call_entries.map((ce) => (
                                    <div key={ce.id} className="py-2 flex flex-wrap justify-between gap-2">
                                        <div>
                                            <span className="font-medium">{ce.contact?.name}</span>
                                            <span className="text-slate-500 ml-2">— {ce.visit_purpose}</span>
                                        </div>
                                        <span className="text-slate-600">{ce.outcome}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </TenantLayout>
    );
}
