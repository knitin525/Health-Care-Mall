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
    const iconBox = size === 'sm' ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl';
    const svgSize = size === 'sm' ? 24 : 30;
    const textSize = size === 'sm' ? 'text-xl' : 'text-2xl';
    const mainTextColor = variant === 'dark' ? 'text-white' : 'text-[#0D2B24]';
    const accentTextColor = variant === 'dark' ? 'text-[#34D399]' : 'text-[#0F8B6D]';

    return (
        <Link href={href} className="inline-flex items-center gap-3 group focus:outline-none">
            <span
                className={`${iconBox} bg-gradient-to-br from-[#10B981] via-[#0F8B6D] to-[#065F46] group-hover:scale-[1.03] transition-transform flex items-center justify-center shadow-sm ring-1 ring-black/5 shrink-0`}
                aria-hidden="true"
            >
                <svg width={svgSize} height={svgSize} viewBox="0 0 32 32" fill="none">
                    {/* Protective Medical Shield + Leaf Contour */}
                    <path
                        d="M16 3.5L26 7.5V15.2C26 21.4 21.7 26.5 16 28.5C10.3 26.5 6 21.4 6 15.2V7.5L16 3.5Z"
                        fill="white"
                        fillOpacity="0.14"
                        stroke="white"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                    />
                    {/* Medical Cross */}
                    <path
                        d="M16 9.5V21.5M10 15.5H22"
                        stroke="white"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                    />
                    {/* Integrated ECG Pulse / Growth Accent */}
                    <path
                        d="M8.5 15.5H12.2L14 12.2L17.5 18.8L19.6 15.5H23.5"
                        stroke="#A7F3D0"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Digital Node Spark */}
                    <circle cx="24.5" cy="7.5" r="2" fill="#A7F3D0" />
                </svg>
            </span>
            <span className="leading-tight">
                <span className={`${textSize} font-extrabold tracking-tight ${mainTextColor} block`}>
                    HealthCare<span className={accentTextColor}>Mall</span>
                </span>
                {subtitle && (
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${accentTextColor}`}>
                        {subtitle}
                    </span>
                )}
            </span>
        </Link>
    );
}
