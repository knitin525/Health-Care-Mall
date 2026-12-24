import { Head, useForm, usePage } from '@inertiajs/react';
import TenantLayout from '@/layouts/TenantLayout';

interface ProductMaster {
    id: number;
    sku: string;
    name: string;
    category: string | null;
    approved_material_ref: string | null;
    approved_material_version: string | null;
}

export default function ProductMasters({ products }: { products: ProductMaster[] }) {
    const { currentTenant, currentMembership } = usePage<{
        currentTenant: { slug: string };
        currentMembership: { role: string };
    }>().props;
    const base = `/app/${currentTenant.slug}`;
    const canEdit = ['owner', 'manager'].includes(currentMembership.role);

    const { data, setData, post, processing, reset } = useForm({
        sku: '',
        name: '',
        category: '',
        approved_material_ref: '',
        approved_material_version: '1.0',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`${base}/products`, { onSuccess: () => reset('sku', 'name', 'category', 'approved_material_ref') });
    };

    return (
        <TenantLayout>
            <Head title="Product Master" />
            <div className="space-y-6">
                <h1 className="text-2xl font-bold">Product Master &amp; Approved Detailing References</h1>

                {canEdit && (
                    <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">SKU</label>
                            <input type="text" value={data.sku} onChange={(e) => setData('sku', e.target.value)} placeholder="HCM-TAB-01" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name</label>
                            <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                            <input type="text" value={data.category} onChange={(e) => setData('category', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Approved Material Ref</label>
                            <input type="text" value={data.approved_material_ref} onChange={(e) => setData('approved_material_ref', e.target.value)} placeholder="VA-2026-01" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                        </div>
                        <button type="submit" disabled={processing} className="py-2 px-4 rounded-lg bg-[#087E83] text-white text-sm font-semibold">
                            Save Product
                        </button>
                    </form>
                )}

                <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="p-4">SKU</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Approved Material</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.length === 0 ? (
                                <tr><td colSpan={4} className="p-6 text-slate-500 text-center">No product master records yet.</td></tr>
                            ) : products.map((p) => (
                                <tr key={p.id}>
                                    <td className="p-4 font-mono text-xs font-semibold">{p.sku}</td>
                                    <td className="p-4 font-medium">{p.name}</td>
                                    <td className="p-4 text-slate-600">{p.category ?? '—'}</td>
                                    <td className="p-4 text-slate-600">{p.approved_material_ref ? `${p.approved_material_ref} (v${p.approved_material_version ?? '1.0'})` : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </TenantLayout>
    );
}
