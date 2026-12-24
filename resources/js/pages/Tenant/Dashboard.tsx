import { Head, Link, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface Props {
    stats: {
        active_staff: number;
        seat_limit: number;
        contacts_count: number;
        today_dcrs_submitted: number;
        pending_dcr_approvals: number;
        returned_dcrs: number;
        pending_tour_approvals: number;
        pending_expense_approvals: number;
        approved_expenses_for_settlement: number;
        target_total: number;
        actual_total: number;
        attainment_pct: number | null;
    };
    recentDcrs: Array<{
        id: number;
        report_date: string;
        status: string;
        version: number;
        membership?: { user?: { name: string } };
    }>;
}

export default function Dashboard({ stats, recentDcrs }: Props) {
    const { currentTenant } = usePage<{ currentTenant: { slug: string; legal_name: string } }>().props;
    const base = `/app/${currentTenant.slug}`;

    const cards = [
        { label: "Today's Submitted DCRs", value: stats.today_dcrs_submitted, href: `${base}/dcrs` },
        { label: 'Pending DCR Approvals', value: stats.pending_dcr_approvals, href: `${base}/dcrs` },
        { label: 'Pending Expense Approvals', value: stats.pending_expense_approvals, href: `${base}/expenses` },
        { label: 'Finance Settlement Queue', value: stats.approved_expenses_for_settlement, href: `${base}/expenses` },
        { label: 'Active Staff / Seats', value: `${stats.active_staff} / ${stats.seat_limit}`, href: `${base}/team` },
        {
            label: 'Monthly Target Attainment',
            value: stats.attainment_pct !== null ? `${stats.attainment_pct}%` : 'No target set',
            href: `${base}/targets`,
        },
    ];

    return (
        <TenantLayout>
            <Head title={`Dashboard — ${currentTenant.legal_name}`} />
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Workspace Overview</h1>
                        <p className="text-sm text-slate-600">Operational summary for {currentTenant.legal_name}.</p>
                    </div>
                    <div className="flex gap-2">
                        <Link href={`${base}/dcrs`} className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                            Log Daily Call
                        </Link>
                        <Link href={`${base}/expenses`} className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold">
                            Submit Expense
                        </Link>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cards.map((c) => (
                        <Link key={c.label} href={c.href} className="bg-white rounded-xl border border-slate-200 p-5 hover:border-[#087E83] transition">
                            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{c.label}</div>
                            <div className="text-2xl font-bold mt-2">{c.value}</div>
                        </Link>
                    ))}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6">
                    <h2 className="font-bold text-lg mb-4">Recent Daily Call Reports</h2>
                    {recentDcrs.length === 0 ? (
                        <p className="text-sm text-slate-500">No DCRs logged yet. Start by adding a contact and logging your first call.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="py-2 pr-4">Date</th>
                                        <th className="py-2 pr-4">Representative</th>
                                        <th className="py-2 pr-4">Version</th>
                                        <th className="py-2">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {recentDcrs.map((d) => (
                                        <tr key={d.id}>
                                            <td className="py-2.5 pr-4 font-medium">{d.report_date}</td>
                                            <td className="py-2.5 pr-4">{d.membership?.user?.name ?? 'Member'}</td>
                                            <td className="py-2.5 pr-4">v{d.version}</td>
                                            <td className="py-2.5 capitalize">{d.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </TenantLayout>
    );
}
