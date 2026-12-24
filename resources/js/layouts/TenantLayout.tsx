import { Link, usePage } from '@inertiajs/react';
import { BarChart3, Calendar, ClipboardList, Contact, LayoutDashboard, LogOut, MapPin, Package, ReceiptIndianRupee, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import BrandLogo from '@/components/BrandLogo';

interface TenantSharedProps {
    [key: string]: unknown;
    auth: {
        user: { id: number; name: string; email: string };
        memberships: Array<{ id: number; role: string; tenant: { slug: string; legal_name: string } }>;
    };
    currentTenant: { id: number; slug: string; legal_name: string; status: string };
    currentMembership: { id: number; role: string; status: string };
    flash?: { success?: string; error?: string };
}

export default function TenantLayout({ children }: { children: ReactNode }) {
    const { auth, currentTenant, currentMembership, flash } = usePage<TenantSharedProps>().props;
    const { url } = usePage();
    const base = `/app/${currentTenant.slug}`;
    const role = currentMembership.role;

    const navItems = [
        { label: 'Overview', href: base, icon: LayoutDashboard, show: true },
        { label: 'Daily Call Reports', href: `${base}/dcrs`, icon: ClipboardList, show: true },
        { label: 'Tour Plans', href: `${base}/tour-plans`, icon: Calendar, show: true },
        { label: 'Expenses', href: `${base}/expenses`, icon: ReceiptIndianRupee, show: true },
        { label: 'Contacts CRM', href: `${base}/contacts`, icon: Contact, show: true },
        { label: 'Product Master', href: `${base}/products`, icon: Package, show: true },
        { label: 'Territories', href: `${base}/territories`, icon: MapPin, show: true },
        { label: 'Targets & Reports', href: `${base}/targets`, icon: BarChart3, show: ['owner', 'manager', 'finance', 'analyst'].includes(role) },
        { label: 'Team & Seats', href: `${base}/team`, icon: Users, show: ['owner', 'manager', 'analyst'].includes(role) },
    ].filter((i) => i.show);

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#F7FAF9] text-[#0D2B24]">
            {/* Light Airy Sidebar matching referral */}
            <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between shrink-0">
                <div>
                    <div className="p-5 border-b border-slate-100">
                        <BrandLogo href="/" subtitle="Pharma Workspace" size="sm" />
                        <div className="mt-3 text-xs font-semibold text-[#0D2B24] truncate">{currentTenant.legal_name}</div>
                        <div className="text-[11px] uppercase tracking-wider text-[#0F8B6D] font-semibold mt-0.5">Role: {role}</div>

                        {auth.memberships.length > 1 && (
                            <div className="mt-3">
                                <select
                                    aria-label="Switch workspace"
                                    value={currentTenant.slug}
                                    onChange={(e) => {
                                        window.location.href = `/app/${e.target.value}`;
                                    }}
                                    className="w-full rounded-lg bg-[#F7FAF9] border border-slate-200 text-xs text-[#0D2B24] px-2.5 py-1.5"
                                >
                                    {auth.memberships.map((m) => (
                                        <option key={m.id} value={m.tenant.slug}>
                                            {m.tenant.legal_name} ({m.role})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <nav className="p-3 space-y-1">
                        {navItems.map((item) => {
                            const active = url === item.href || (item.href !== base && url.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-base font-medium transition ${
                                        active
                                            ? 'bg-[#E8F6F2] text-[#0F8B6D] font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-[#0D2B24]'
                                    }`}
                                >
                                    <item.icon className={`w-5 h-5 ${active ? 'text-[#0F8B6D]' : 'text-slate-400'}`} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom Plan / Account Card */}
                <div className="p-4 space-y-3">
                    <div className="rounded-xl bg-[#F7FAF9] border border-slate-200/80 p-3.5 text-xs space-y-1.5">
                        <div className="font-bold text-[#0F8B6D] uppercase tracking-wider text-[10px]">HCM Automation</div>
                        <p className="text-slate-600 leading-snug">Need more seats or custom territory exports?</p>
                        <Link href="/pricing" className="block text-center py-1.5 rounded-lg bg-[#0F8B6D] text-white font-semibold hover:bg-[#0B6E56]">
                            View Plans
                        </Link>
                    </div>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header Bar */}
                <header className="h-18 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-500">
                        {currentTenant.legal_name} · <span className="text-[#0F8B6D] font-semibold capitalize">{currentTenant.status}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                        <Link href="/account" className="font-semibold text-[#0D2B24] hover:text-[#0F8B6D]">
                            {auth.user.name}
                        </Link>
                        <Link href="/logout" method="post" as="button" className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600">
                            <LogOut className="w-3.5 h-3.5" /> Sign out
                        </Link>
                    </div>
                </header>

                {flash?.success && (
                    <div className="bg-[#E8F6F2] border-b border-[#0F8B6D]/25 text-[#0D2B24] px-6 py-3 text-sm font-medium">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-6 py-3 text-sm font-medium">
                        {flash.error}
                    </div>
                )}
                <main className="p-4 sm:p-8 flex-1">{children}</main>
            </div>
        </div>
    );
}
