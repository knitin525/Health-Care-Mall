import { Head, router, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface TourPlan {
    id: number;
    plan_date: string;
    status: string;
    version: number;
    return_reason: string | null;
    membership?: { user?: { name: string } };
    items: Array<{ id: number; sequence: number; purpose: string; contact?: { name: string; city: string | null } }>;
}

export default function TourPlans({
    tourPlans,
    contacts,
}: {
    tourPlans: TourPlan[];
    contacts: Array<{ id: number; name: string; city: string | null }>;
}) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const canApprove = ['owner', 'manager'].includes(currentMembership.role);

    const { data, setData, post, processing, reset } = useForm({
        plan_date: new Date().toISOString().slice(0, 10),
        contact_id: contacts[0]?.id ? String(contacts[0].id) : '',
        purpose: 'Product Detailing',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/tour-plans`, { onSuccess: () => reset('notes') });
    };

    return (
        <TenantLayout>
            <Head title="Tour Plans" />
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Monthly &amp; Daily Tour Plans</h1>

                <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-4 gap-3 items-end">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Plan Date</label>
                        <input type="date" value={data.plan_date} onChange={(e) => setData('plan_date', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Contact</label>
                        <select value={data.contact_id} onChange={(e) => setData('contact_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required>
                            <option value="">Select contact...</option>
                            {contacts.map((c) => <option key={c.id} value={c.id}>{c.name} {c.city ? `(${c.city})` : ''}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Visit Purpose</label>
                        <input type="text" value={data.purpose} onChange={(e) => setData('purpose', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                        Add to Tour Plan
                    </button>
                </form>

                <div className="space-y-4">
                    {tourPlans.length === 0 ? (
                        <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500 text-center">No tour plans yet.</div>
                    ) : tourPlans.map((plan) => (
                        <div key={plan.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="font-bold">{plan.plan_date}</span>
                                    <span className="text-xs text-slate-500 ml-2">by {plan.membership?.user?.name} (v{plan.version})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs uppercase font-semibold px-2.5 py-0.5 rounded-full bg-slate-100">{plan.status}</span>
                                    {['draft', 'returned'].includes(plan.status) && (
                                        <button type="button" onClick={() => router.post(`${base}/tour-plans/${plan.id}/submit`)} className="px-3 py-1 rounded bg-[#087E83] text-white text-xs font-semibold">
                                            Submit
                                        </button>
                                    )}
                                    {canApprove && plan.status === 'submitted' && (
                                        <>
                                            <button type="button" onClick={() => router.post(`${base}/tour-plans/${plan.id}/approve`)} className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-semibold">
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const reason = window.prompt('Return reason:');
                                                    if (reason) router.post(`${base}/tour-plans/${plan.id}/return`, { reason });
                                                }}
                                                className="px-3 py-1 rounded bg-amber-600 text-white text-xs font-semibold"
                                            >
                                                Return
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            {plan.return_reason && <div className="text-xs text-amber-800 bg-amber-50 p-2 rounded">Return reason: {plan.return_reason}</div>}
                            <ul className="text-sm divide-y divide-slate-100">
                                {plan.items.map((item) => (
                                    <li key={item.id} className="py-1.5 flex justify-between">
                                        <span>#{item.sequence} {item.contact?.name}</span>
                                        <span className="text-slate-600">{item.purpose}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </TenantLayout>
    );
}
