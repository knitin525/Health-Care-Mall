import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface SharedProps {
    [key: string]: unknown;
    auth: {
        user: { id: number; name: string; email: string; is_platform_admin: boolean } | null;
        memberships: Array<{ id: number; role: string; tenant: { slug: string; legal_name: string } }>;
    };
    flash?: { success?: string; error?: string };
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const { auth, flash } = usePage<SharedProps>().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    const appHref = auth.user
        ? auth.user.is_platform_admin
            ? '/admin'
            : auth.memberships[0]
              ? `/app/${auth.memberships[0].tenant.slug}`
              : '/account'
        : '/login';

    return (
        <div className="min-h-screen flex flex-col bg-[#F4F8FA] text-[#123440]">
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link href="/" className="text-xl font-bold tracking-tight text-[#123440]">
                        HealthCare<span className="text-[#087E83]">Mall</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
                        <Link href="/solutions/pharma" className="hover:text-[#087E83] transition">Solutions</Link>
                        <Link href="/marketplace" className="hover:text-[#087E83] transition">Marketplace</Link>
                        <Link href="/directory" className="hover:text-[#087E83] transition">Directory</Link>
                        <Link href="/resources" className="hover:text-[#087E83] transition">Resources</Link>
                        <Link href="/pricing" className="hover:text-[#087E83] transition">Pricing</Link>
                        <Link href="/about" className="hover:text-[#087E83] transition">About</Link>
                    </nav>

                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            href="/contact"
                            className="px-3.5 py-2 text-sm font-medium text-[#123440] hover:text-[#087E83]"
                        >
                            Book Demo
                        </Link>
                        <Link
                            href={appHref}
                            className="px-4 py-2 rounded-lg bg-[#087E83] text-white text-sm font-semibold hover:bg-[#066367] transition"
                        >
                            {auth.user ? 'Open Workspace' : 'Sign In'}
                        </Link>
                    </div>

                    <button
                        type="button"
                        aria-label="Toggle Menu"
                        className="md:hidden p-2 rounded-lg border border-slate-200"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 text-sm font-medium">
                        <Link href="/solutions/pharma" className="block py-1">Solutions</Link>
                        <Link href="/marketplace" className="block py-1">Marketplace</Link>
                        <Link href="/directory" className="block py-1">Directory</Link>
                        <Link href="/resources" className="block py-1">Resources</Link>
                        <Link href="/pricing" className="block py-1">Pricing</Link>
                        <Link href="/about" className="block py-1">About</Link>
                        <Link href={appHref} className="block py-2 px-3 rounded bg-[#087E83] text-white text-center font-semibold">
                            {auth.user ? 'Open Workspace' : 'Sign In'}
                        </Link>
                    </div>
                )}
            </header>

            {flash?.success && (
                <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-900 px-4 py-3 text-sm text-center">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-4 py-3 text-sm text-center">
                    {flash.error}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="bg-[#123440] text-slate-200 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <div className="text-xl font-bold text-white mb-3">
                            HealthCare<span className="text-[#4dd4d9]">Mall</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            The digital operating system for Indian pharmaceutical businesses. Founded by Mr. Nishant Sharma.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Platform</h4>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li><Link href="/solutions/pharma" className="hover:text-white">HCM Automation</Link></li>
                            <li><Link href="/marketplace" className="hover:text-white">HCM Marketplace</Link></li>
                            <li><Link href="/directory" className="hover:text-white">HCM Connect</Link></li>
                            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Resources</h4>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li><Link href="/resources" className="hover:text-white">All Articles</Link></li>
                            <li><Link href="/resources?category=medicines" className="hover:text-white">Medicines</Link></li>
                            <li><Link href="/resources?category=wellness" className="hover:text-white">Wellness</Link></li>
                            <li><Link href="/about" className="hover:text-white">About Founder</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Trust & Contact</h4>
                        <ul className="space-y-2 text-sm text-slate-300">
                            <li><Link href="/contact" className="hover:text-white">Contact & Demo</Link></li>
                            <li><Link href="/privacy" className="hover:text-white">Privacy & DPDP Notice</Link></li>
                            <li><Link href="/terms" className="hover:text-white">Terms & Refund Policy</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-slate-300 space-y-2">
                        <p>&copy; {new Date().getFullYear()} HealthcareMall.in. All rights reserved.</p>
                        <p>
                            <strong>Educational & Operational Disclaimer:</strong> Educational resources on this platform are for awareness only and do not constitute medical advice. HCM Automation and HCM Connect are B2B operational tools and do not process prescriptions or medicine sales.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
