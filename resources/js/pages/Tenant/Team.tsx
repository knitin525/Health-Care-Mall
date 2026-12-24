import { Head, router, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface Member {
    id: number;
    role: string;
    status: string;
    user: { id: number; name: string; email: string };
    manager?: { user?: { name: string } } | null;
}

export default function Team({ members, seatLimit, activeSeats }: { members: Member[]; seatLimit: number; activeSeats: number }) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const isOwner = currentMembership.role === 'owner';

    const { data, setData, post, processing, reset } = useForm({
        name: '',
        email: '',
        role: 'mr',
        manager_membership_id: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/team`, { onSuccess: () => reset() });
    };

    return (
        <TenantLayout>
            <Head title="Team & Seats" />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Team &amp; Role Assignments</h1>
                        <p className="text-sm text-slate-600">Seats used: {activeSeats} of {seatLimit}</p>
                    </div>
                </div>

                {isOwner && (
                    <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                            <select
                                value={data.role}
                                onChange={(e) => setData('role', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="mr">MR</option>
                                <option value="manager">Manager</option>
                                <option value="finance">Finance</option>
                                <option value="analyst">Analyst</option>
                                <option value="owner">Owner</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Reports To</label>
                            <select
                                value={data.manager_membership_id}
                                onChange={(e) => setData('manager_membership_id', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="">None</option>
                                {members.filter((m) => ['owner', 'manager'].includes(m.role)).map((m) => (
                                    <option key={m.id} value={m.id}>{m.user.name}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold hover:bg-[#066367]"
                        >
                            Invite Member
                        </button>
                    </form>
                )}

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Manager</th>
                                <th className="p-4">Status</th>
                                {isOwner && <th className="p-4">Action</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {members.map((m) => (
                                <tr key={m.id}>
                                    <td className="p-4 font-medium">{m.user.name}</td>
                                    <td className="p-4 text-slate-600">{m.user.email}</td>
                                    <td className="p-4 uppercase text-xs font-semibold">{m.role}</td>
                                    <td className="p-4 text-slate-600">{m.manager?.user?.name ?? '—'}</td>
                                    <td className="p-4 capitalize">{m.status}</td>
                                    {isOwner && (
                                        <td className="p-4">
                                            <button
                                                type="button"
                                                onClick={() => router.post(`${base}/team/${m.id}/toggle`)}
                                                className="text-xs font-semibold text-[#087E83] hover:underline"
                                            >
                                                {m.status === 'active' ? 'Suspend' : 'Activate'}
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </TenantLayout>
    );
}
