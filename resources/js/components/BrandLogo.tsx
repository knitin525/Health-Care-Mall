import { Link } from '@inertiajs/react';

export default function BrandLogo({
    href = '/',
    subtitle,
    size = 'md',
    variant = 'light',
}: {
    href?: string;
    subtitle?: string;
    size?: 'sm' | 'md';
    variant?: 'light' | 'dark';
}) {
    const imgHeight = size === 'sm' ? 'h-[51px]' : 'h-[61px]';
    const wrapperClass =
        variant === 'dark'
            ? 'inline-flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl shadow-xs'
            : 'inline-flex items-center gap-2.5';

    return (
        <Link href={href} className={`${wrapperClass} group focus:outline-none`}>
            <img
                src="/images/logo.png"
                alt="HealthCareMall"
                className={`${imgHeight} w-auto object-contain group-hover:opacity-95 transition-opacity`}
            />
            {subtitle && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F8B6D] border-l border-slate-200 pl-2.5">
                    {subtitle}
                </span>
            )}
        </Link>
    );
}
