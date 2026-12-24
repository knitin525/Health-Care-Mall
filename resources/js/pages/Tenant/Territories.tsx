import { Head, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface Territory {
    id: number;
    name: string;
    code: string;
    parent?: { name: string; code: string } | null;
}

export default function Territories({ territories }: { territories: Territory[] }) {
    const { currentTenant } = usePage<{ currentTenant: { slug: string } }>().props;
    const base = `/app/${currentTenant.slug}`;
    const { data, setData, post, processing, reset } = useForm({ name: '', code: '', parent_id: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/territories`, { onSuccess: () => reset() });
    };

    return (
        <TenantLayout>
            <Head title="Territories" />
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Territories</h1>
                <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-4 gap-3 items-end">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Territory Name</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            placeholder="Chandigarh HQ"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Code</label>
                        <input
                            type="text"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            placeholder="CHD-01"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Parent Territory</label>
                        <select
                            value={data.parent_id}
                            onChange={(e) => setData('parent_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            <option value="">None (Top Level)</option>
                            {territories.map((t) => (
                                <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                        Add Territory
                    </button>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="p-4">Code</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Parent</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {territories.length === 0 ? (
                                <tr><td colSpan={3} className="p-6 text-slate-500 text-center">No territories defined yet.</td></tr>
                            ) : territories.map((t) => (
                                <tr key={t.id}>
                                    <td className="p-4 font-mono text-xs font-semibold">{t.code}</td>
                                    <td className="p-4 font-medium">{t.name}</td>
                                    <td className="p-4 text-slate-600">{t.parent ? `${t.parent.name} (${t.parent.code})` : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </TenantLayout>
    );
}
