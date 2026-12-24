import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import TenantLayout from '@/layouts/TenantLayout';

interface ContactItem {
    id: number;
    name: string;
    contact_type: string;
    specialty: string | null;
    organization: string | null;
    city: string | null;
    territory?: { name: string; code: string } | null;
}

export default function Contacts({
    contacts,
    territories,
    filters,
}: {
    contacts: { data: ContactItem[] };
    territories: Array<{ id: number; name: string; code: string }>;
    filters: { q: string };
}) {
    const { currentTenant } = usePage<{ currentTenant: { slug: string } }>().props;
    const base = `/app/${currentTenant.slug}`;
    const [q, setQ] = useState(filters.q ?? '');

    const { data, setData, post, processing, reset } = useForm({
        name: '',
        contact_type: 'hcp',
        specialty: '',
        organization: '',
        city: '',
        territory_id: '',
    });

    const csvForm = useForm({
        csv_text: "name,contact_type,city,specialty\nDr. Meera Sharma,hcp,Chandigarh,General Physician",
        dry_run: true,
    });

    const submitContact = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/contacts`, { onSuccess: () => reset() });
    };

    return (
        <TenantLayout>
            <Head title="Contacts CRM" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Business &amp; HCP Contacts</h1>
                        <p className="text-xs text-slate-500">B2B directory only — do not store patient records or prescriptions.</p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get(`${base}/contacts`, { q }, { preserveState: true });
                        }}
                        className="flex gap-2"
                    >
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search name, city..."
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        />
                        <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#123440] text-white text-sm">Search</button>
                    </form>
                </div>

                <form onSubmit={submitContact} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-6 gap-3 items-end">
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Name</label>
                        <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
                        <select value={data.contact_type} onChange={(e) => setData('contact_type', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="hcp">HCP</option>
                            <option value="stockist">Stockist</option>
                            <option value="chemist">Chemist</option>
                            <option value="institution">Institution</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                        <input type="text" value={data.city} onChange={(e) => setData('city', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Territory</label>
                        <select value={data.territory_id} onChange={(e) => setData('territory_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="">Unassigned</option>
                            {territories.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                        Add Contact
                    </button>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Specialty / Org</th>
                                <th className="p-4">City</th>
                                <th className="p-4">Territory</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contacts.data.length === 0 ? (
                                <tr><td colSpan={5} className="p-6 text-slate-500 text-center">No contacts found.</td></tr>
                            ) : contacts.data.map((c) => (
                                <tr key={c.id}>
                                    <td className="p-4 font-medium">{c.name}</td>
                                    <td className="p-4 uppercase text-xs font-semibold">{c.contact_type}</td>
                                    <td className="p-4 text-slate-600">{c.specialty || c.organization || '—'}</td>
                                    <td className="p-4 text-slate-600">{c.city ?? '—'}</td>
                                    <td className="p-4 text-slate-600">{c.territory?.name ?? '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h2 className="font-bold text-sm">CSV Import (Dry-Run &amp; Commit)</h2>
                    <textarea
                        rows={3}
                        value={csvForm.data.csv_text}
                        onChange={(e) => csvForm.setData('csv_text', e.target.value)}
                        className="w-full rounded-lg border border-slate-300 p-2 font-mono text-xs"
                    />
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => router.post(`${base}/contacts/import`, { csv_text: csvForm.data.csv_text, dry_run: true })}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                        >
                            Validate (Dry Run)
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                router.post(`${base}/contacts/import`, { csv_text: csvForm.data.csv_text, dry_run: false });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#087E83] text-white text-xs font-semibold"
                        >
                            Commit Import
                        </button>
                    </div>
                </div>
            </div>
        </TenantLayout>
    );
}
