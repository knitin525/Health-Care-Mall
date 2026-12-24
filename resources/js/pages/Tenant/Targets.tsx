import { Head, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface Props {
    period: string;
    targets: Array<{ id: number; territory_id: number | null; target_value: number }>;
    actuals: Array<{ id: number; territory_id: number | null; actual_value: number }>;
    territories: Array<{ id: number; name: string; code: string }>;
}

export default function Targets({ period, targets, actuals, territories }: Props) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const canEdit = ['owner', 'manager'].includes(currentMembership.role);

    const { data, setData, post, processing } = useForm({
        period_ym: period,
        territory_id: '',
        target_inr: '',
        actual_inr: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/targets`);
    };

    const totalTarget = targets.reduce((sum, t) => sum + t.target_value, 0);
    const totalActual = actuals.reduce((sum, a) => sum + a.actual_value, 0);
    const attainment = totalTarget > 0 ? ((totalActual / totalTarget) * 100).toFixed(1) : null;

    return (
        <TenantLayout>
            <Head title="Targets & Reports" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Targets &amp; Sales Aggregates ({period})</h1>
                        <p className="text-sm text-slate-600">
                            Target: ₹{(totalTarget / 100).toLocaleString('en-IN')} | Actual: ₹{(totalActual / 100).toLocaleString('en-IN')} | Attainment: {attainment ? `${attainment}%` : 'N/A (zero target)'}
                        </p>
                    </div>
                    <a
                        href={`${base}/reports/dcrs.csv`}
                        className="px-4 py-2 rounded-lg bg-[#123440] text-white text-sm font-semibold"
                    >
                        Export DCRs (CSV)
                    </a>
                </div>

                {canEdit && (
                    <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Month (YYYY-MM)</label>
                            <input type="text" value={data.period_ym} onChange={(e) => setData('period_ym', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Territory</label>
                            <select value={data.territory_id} onChange={(e) => setData('territory_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                                <option value="">Company-wide</option>
                                {territories.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Target (INR)</label>
                            <input type="number" min="0" value={data.target_inr} onChange={(e) => setData('target_inr', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Actual Sales (INR)</label>
                            <input type="number" min="0" value={data.actual_inr} onChange={(e) => setData('actual_inr', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                        </div>
                        <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                            Save Target
                        </button>
                    </form>
                )}
            </div>
        </TenantLayout>
    );
}
