import { Head, router, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface ExpenseItem {
    id: number;
    expense_date: string;
    category: string;
    amount_paise: number;
    description: string | null;
    status: string;
    settlement_reference: string | null;
    membership?: { user?: { name: string } };
    files?: Array<{ id: number; original_name: string }>;
}

export default function Expenses({ expenses }: { expenses: ExpenseItem[] }) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const role = currentMembership.role;
    const canApprove = ['owner', 'manager'].includes(role);
    const canSettle = ['owner', 'finance'].includes(role);

    const { data, setData, post, processing, reset } = useForm<{
        expense_date: string;
        category: string;
        amount_inr: string;
        description: string;
        receipt: File | null;
    }>({
        expense_date: new Date().toISOString().slice(0, 10),
        category: 'travel',
        amount_inr: '',
        description: '',
        receipt: null,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/expenses`, {
            forceFormData: true,
            onSuccess: () => reset('amount_inr', 'description', 'receipt'),
        });
    };

    return (
        <TenantLayout>
            <Head title="Expenses" />
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Field Expenses &amp; Settlement</h1>

                <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-6 gap-3 items-end">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                        <input type="date" value={data.expense_date} onChange={(e) => setData('expense_date', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                        <select value={data.category} onChange={(e) => setData('category', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="travel">Travel</option>
                            <option value="allowance">Daily Allowance</option>
                            <option value="stay">Stay</option>
                            <option value="meeting">Meeting</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (INR)</label>
                        <input type="number" step="0.01" min="1" value={data.amount_inr} onChange={(e) => setData('amount_inr', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
                        <input type="text" value={data.description} onChange={(e) => setData('description', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Receipt (JPG/PNG/PDF)</label>
                        <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setData('receipt', e.target.files?.[0] ?? null)} className="w-full text-xs" />
                    </div>
                    <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                        Submit Claim
                    </button>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Member</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Receipt</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {expenses.length === 0 ? (
                                <tr><td colSpan={7} className="p-6 text-slate-500 text-center">No expenses submitted yet.</td></tr>
                            ) : expenses.map((ex) => (
                                <tr key={ex.id}>
                                    <td className="p-4">{ex.expense_date}</td>
                                    <td className="p-4 font-medium">{ex.membership?.user?.name}</td>
                                    <td className="p-4 capitalize">{ex.category}</td>
                                    <td className="p-4 font-semibold">₹{(ex.amount_paise / 100).toLocaleString('en-IN')}</td>
                                    <td className="p-4">
                                        {ex.files && ex.files.length > 0 ? (
                                            <a href={`${base}/expenses/files/${ex.files[0].id}`} className="text-xs font-semibold text-[#087E83] hover:underline">
                                                {ex.files[0].original_name}
                                            </a>
                                        ) : '—'}
                                    </td>
                                    <td className="p-4 capitalize">{ex.status}{ex.settlement_reference ? ` (${ex.settlement_reference})` : ''}</td>
                                    <td className="p-4 flex gap-2">
                                        {canApprove && ex.status === 'submitted' && (
                                            <button type="button" onClick={() => router.post(`${base}/expenses/${ex.id}/approve`)} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-semibold">
                                                Approve
                                            </button>
                                        )}
                                        {canSettle && ex.status === 'approved' && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const ref = window.prompt('Settlement reference (e.g. NEFT-12345):');
                                                    if (ref) router.post(`${base}/expenses/${ex.id}/settle`, { settlement_reference: ref });
                                                }}
                                                className="px-2.5 py-1 rounded bg-[#087E83] text-white text-xs font-semibold"
                                            >
                                                Settle
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </TenantLayout>
    );
}
