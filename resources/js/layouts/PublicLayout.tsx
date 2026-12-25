import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import BrandLogo from '@/components/BrandLogo';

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
        <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-[#0D2B24]">
            <div className="bg-[#0B4F3E] text-emerald-50 text-xs sm:text-sm py-2 px-4 text-center font-medium">
                HealthcareMall.in · Curated OTC &amp; Wellness Discovery, B2B Pharma Software &amp; Digital Templates
            </div>
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between gap-6">
                    <BrandLogo href="/" />

                    <nav className="hidden md:flex items-center gap-6 text-[16px] font-semibold text-slate-700">
                        <Link href="/health-store" className="hover:text-[#0F8B6D] transition">Health Store</Link>
                        <Link href="/our-brands" className="hover:text-[#0F8B6D] transition">Our Brands</Link>
                        <Link href="/solutions/pharma" className="hover:text-[#0F8B6D] transition">Solutions</Link>
                        <Link href="/marketplace" className="hover:text-[#0F8B6D] transition">Digital</Link>
                        <Link href="/directory" className="hover:text-[#0F8B6D] transition">Directory</Link>
                        <Link href="/resources" className="hover:text-[#0F8B6D] transition">Resources</Link>
                        <Link href="/pricing" className="hover:text-[#0F8B6D] transition">Pricing</Link>
                    </nav>

                    <div className="hidden md:flex items-center gap-4">
                        <Link
                            href={appHref}
                            className="px-4 py-2.5 text-base font-semibold text-[#0D2B24] hover:text-[#0F8B6D] transition"
                        >
                            {auth.user ? 'Workspace' : 'Sign In'}
                        </Link>
                        <Link
                            href="/contact"
                            className="px-5 py-3 rounded-xl bg-[#0F8B6D] hover:bg-[#0B6E56] text-white text-base font-semibold shadow-xs transition"
                        >
                            Get Started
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
                        <div className="pt-2 flex gap-2">
                            <Link href={appHref} className="flex-1 py-2 text-center rounded-lg border border-slate-300 font-semibold">
                                {auth.user ? 'Workspace' : 'Sign In'}
                            </Link>
                            <Link href="/contact" className="flex-1 py-2 text-center rounded-lg bg-[#0F8B6D] text-white font-semibold">
                                Get Started
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {flash?.success && (
                <div className="bg-[#E8F6F2] border-b border-[#0F8B6D]/25 text-[#0D2B24] px-4 py-3 text-sm text-center font-medium">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="bg-rose-50 border-b border-rose-200 text-rose-900 px-4 py-3 text-sm text-center font-medium">
                    {flash.error}
                </div>
            )}

            <main className="flex-1">{children}</main>

            <footer className="bg-[#0B231D] text-slate-200 mt-16 border-t border-emerald-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
                    <div className="md:col-span-4 space-y-4">
                        <BrandLogo href="/" variant="dark" />
                        <p className="text-base text-slate-300 leading-relaxed max-w-sm">
                            The digital operating system for Indian pharmaceutical businesses. Founded by Mr. Nishant Sharma to bring operational clarity and accessible healthcare knowledge.
                        </p>
                    </div>
                    <div className="md:col-span-3">
                        <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Platform</h4>
                        <ul className="space-y-3 text-base text-slate-300">
                            <li><Link href="/solutions/pharma" className="hover:text-[#34D399] transition">HCM Automation</Link></li>
                            <li><Link href="/marketplace" className="hover:text-[#34D399] transition">HCM Marketplace</Link></li>
                            <li><Link href="/directory" className="hover:text-[#34D399] transition">HCM Connect</Link></li>
                            <li><Link href="/pricing" className="hover:text-[#34D399] transition">Pricing</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-3">
                        <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Resources</h4>
                        <ul className="space-y-3 text-base text-slate-300">
                            <li><Link href="/resources" className="hover:text-[#34D399] transition">All Articles</Link></li>
                            <li><Link href="/resources?category=medicines" className="hover:text-[#34D399] transition">Medicines</Link></li>
                            <li><Link href="/resources?category=wellness" className="hover:text-[#34D399] transition">Wellness</Link></li>
                            <li><Link href="/about" className="hover:text-[#34D399] transition">About Founder</Link></li>
                        </ul>
                    </div>
                    <div className="md:col-span-2">
                        <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Trust &amp; Legal</h4>
                        <ul className="space-y-3 text-base text-slate-300">
                            <li><Link href="/contact" className="hover:text-[#34D399] transition">Contact &amp; Demo</Link></li>
                            <li><Link href="/privacy" className="hover:text-[#34D399] transition">Privacy &amp; DPDP</Link></li>
                            <li><Link href="/terms" className="hover:text-[#34D399] transition">Terms &amp; Refunds</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/10 bg-[#071814]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between gap-4 text-sm text-slate-300">
                        <p className="font-medium">&copy; {new Date().getFullYear()} HealthcareMall.in. All rights reserved.</p>
                        <p className="max-w-2xl text-slate-400">
                            <strong className="text-slate-200">Disclaimer:</strong> Educational resources are for awareness only and not medical advice. HCM Automation &amp; Connect do not process prescriptions or medicine sales.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
