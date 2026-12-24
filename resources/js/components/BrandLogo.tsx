import { Link } from '@inertiajs/react';

export default function BrandLogo({
    href = '/',
    subtitle,
    size = 'md',
}: {
    href?: string;
    subtitle?: string;
    size?: 'sm' | 'md';
}) {
    const iconBox = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl';
    const textSize = size === 'sm' ? 'text-base' : 'text-lg';

    return (
        <Link href={href} className="inline-flex items-center gap-2.5 group focus:outline-none">
            <span
                className={`${iconBox} bg-[#0F8B6D] group-hover:bg-[#0B6E56] transition-colors flex items-center justify-center shadow-xs shrink-0`}
                aria-hidden="true"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="5" stroke="white" strokeWidth="1.8" strokeOpacity="0.35" />
                    <path
                        d="M12 7V17M7 12H17"
                        stroke="white"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <circle cx="17.5" cy="6.5" r="2" fill="#A7F3D0" />
                </svg>
            </span>
            <span className="leading-tight">
                <span className={`${textSize} font-bold tracking-tight text-[#0D2B24] block`}>
                    HealthCare<span className="text-[#0F8B6D]">Mall</span>
                </span>
                {subtitle && (
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#0F8B6D]">
                        {subtitle}
                    </span>
                )}
            </span>
        </Link>
    );
}
