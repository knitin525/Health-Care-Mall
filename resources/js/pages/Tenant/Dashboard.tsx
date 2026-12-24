import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, ClipboardList, ReceiptIndianRupee, Users } from 'lucide-react';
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
    const { auth, currentTenant } = usePage<{
        auth: { user: { name: string } };
        currentTenant: { slug: string; legal_name: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const seatPct = Math.min(100, Math.round((stats.active_staff / Math.max(1, stats.seat_limit)) * 100));

    return (
        <TenantLayout>
            <Head title={`Dashboard — ${currentTenant.legal_name}`} />
            <div className="space-y-6">
                {/* Greeting + Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[#0D2B24]">Welcome back, {auth.user.name}</h1>
                        <p className="text-sm text-slate-500">
                            {stats.pending_dcr_approvals + stats.pending_expense_approvals} item(s) awaiting approval in {currentTenant.legal_name}.
                        </p>
                    </div>
                    <div className="flex gap-2.5">
                        <Link href={`${base}/dcrs`} className="px-4 py-2 rounded-lg bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-sm font-semibold shadow-xs transition">
                            + Log Daily Call
                        </Link>
                        <Link href={`${base}/expenses`} className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#0F8B6D] text-sm font-semibold transition">
                            + Submit Expense
                        </Link>
                    </div>
                </div>

                {/* Top KPI Cards with Circular Ring Indicators matching referral */}
                <div className="grid sm:grid-cols-3 gap-5">
                    <Link href={`${base}/dcrs`} className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-center justify-between hover:border-[#0F8B6D] transition">
                        <div>
                            <div className="text-xs font-medium text-slate-500">Today&apos;s Submitted DCRs</div>
                            <div className="text-3xl font-bold text-[#0D2B24] mt-1">{stats.today_dcrs_submitted}</div>
                            <div className="text-xs text-[#0F8B6D] font-medium mt-1">{stats.pending_dcr_approvals} pending review</div>
                        </div>
                        <span className="w-12 h-12 rounded-full border-4 border-[#E8F6F2] flex items-center justify-center text-[#0F8B6D]">
                            <ClipboardList className="w-5 h-5" />
                        </span>
                    </Link>

                    <Link href={`${base}/expenses`} className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-center justify-between hover:border-[#0F8B6D] transition">
                        <div>
                            <div className="text-xs font-medium text-slate-500">Expense Claims Queue</div>
                            <div className="text-3xl font-bold text-[#0D2B24] mt-1">{stats.pending_expense_approvals}</div>
                            <div className="text-xs text-slate-500 mt-1">{stats.approved_expenses_for_settlement} ready for settlement</div>
                        </div>
                        <span className="w-12 h-12 rounded-full border-4 border-[#E8F6F2] flex items-center justify-center text-[#0F8B6D]">
                            <ReceiptIndianRupee className="w-5 h-5" />
                        </span>
                    </Link>

                    <Link href={`${base}/team`} className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-center justify-between hover:border-[#0F8B6D] transition">
                        <div>
                            <div className="text-xs font-medium text-slate-500">Active Staff / Seats</div>
                            <div className="text-3xl font-bold text-[#0D2B24] mt-1">{stats.active_staff} / {stats.seat_limit}</div>
                            <div className="text-xs text-[#0F8B6D] font-medium mt-1">{seatPct}% seat utilization</div>
                        </div>
                        <span className="w-12 h-12 rounded-full border-4 border-[#0F8B6D]/25 flex items-center justify-center text-xs font-bold text-[#0F8B6D]">
                            <Users className="w-5 h-5" />
                        </span>
                    </Link>
                </div>

                {/* 2-Column Body matching referral */}
                <div className="grid lg:grid-cols-12 gap-6">
                    {/* Left 8 cols: Recent DCR Activity */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg text-[#0D2B24]">Recent Daily Call Reports</h2>
                            <Link href={`${base}/dcrs`} className="text-xs font-semibold text-[#0F8B6D] hover:underline">
                                View All &rarr;
                            </Link>
                        </div>
                        {recentDcrs.length === 0 ? (
                            <p className="text-sm text-slate-500 py-6 text-center">
                                No DCRs logged yet. Start by adding a contact and logging your first call.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
                                        <tr>
                                            <th className="py-2.5 pr-4">Date</th>
                                            <th className="py-2.5 pr-4">Representative</th>
                                            <th className="py-2.5 pr-4">Version</th>
                                            <th className="py-2.5">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {recentDcrs.map((d) => (
                                            <tr key={d.id}>
                                                <td className="py-3 pr-4 font-medium">{d.report_date}</td>
                                                <td className="py-3 pr-4 text-slate-600">{d.membership?.user?.name ?? 'Member'}</td>
                                                <td className="py-3 pr-4 text-slate-500">v{d.version}</td>
                                                <td className="py-3">
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-[#E8F6F2] text-[#0F8B6D]">
                                                        {d.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Right 4 cols: Action Queue + Monthly Target Green Highlight Card */}
                    <div className="lg:col-span-4 space-y-5">
                        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h2 className="font-bold text-sm text-[#0D2B24]">Action Queue</h2>
                                <span className="text-[11px] font-semibold text-[#0F8B6D]">TODAY</span>
                            </div>
                            <div className="space-y-2.5 text-xs">
                                <Link href={`${base}/tour-plans`} className="flex items-center justify-between p-3 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <span className="font-medium">Pending Tour Plans</span>
                                    <span className="font-bold text-[#0F8B6D]">{stats.pending_tour_approvals}</span>
                                </Link>
                                <Link href={`${base}/dcrs`} className="flex items-center justify-between p-3 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <span className="font-medium">Returned DCRs to Revise</span>
                                    <span className="font-bold text-amber-700">{stats.returned_dcrs}</span>
                                </Link>
                                <Link href={`${base}/contacts`} className="flex items-center justify-between p-3 rounded-xl bg-[#F7FAF9] hover:bg-[#E8F6F2] transition">
                                    <span className="font-medium">Active Business Contacts</span>
                                    <span className="font-bold text-[#0D2B24]">{stats.contacts_count}</span>
                                </Link>
                            </div>
                        </div>

                        {/* Monthly Goal Green Card matching referral Weekly Goal */}
                        <div className="rounded-2xl bg-gradient-to-br from-[#0F8B6D] to-[#0B6E56] text-white p-5 space-y-3 shadow-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">Monthly Target</span>
                                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                            </div>
                            <div className="text-2xl font-bold">
                                {stats.attainment_pct !== null ? `${stats.attainment_pct}% Attainment` : 'No Target Set'}
                            </div>
                            <p className="text-xs text-emerald-100">
                                Actual: ₹{(stats.actual_total / 100).toLocaleString('en-IN')} of ₹{(stats.target_total / 100).toLocaleString('en-IN')}
                            </p>
                            <Link href={`${base}/targets`} className="inline-block text-xs font-semibold underline text-white">
                                Open Targets &amp; Exports &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </TenantLayout>
    );
}
