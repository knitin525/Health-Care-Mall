import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/layouts/PublicLayout';

interface Article {
    title: string;
    author_name: string;
    reviewer_name: string | null;
    read_minutes: number;
    body: string | null;
    category_name: string | null;
    last_reviewed_at: string | null;
}

export default function ResourceArticle({ post }: { post: Article }) {
    return (
        <PublicLayout>
            <Head title={post.title} />
            <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 space-y-6">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e6f4f4] text-[#087E83]">
                        {post.category_name ?? 'Resources'}
                    </span>
                    <h1 className="text-3xl font-bold">{post.title}</h1>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-4 border-b border-slate-100 pb-4">
                        <span>By {post.author_name}</span>
                        {post.reviewer_name && <span>Reviewed by {post.reviewer_name}</span>}
                        <span>{post.read_minutes} min read</span>
                    </div>

                    <div className="prose prose-slate max-w-none text-slate-700 whitespace-pre-line leading-relaxed">
                        {post.body}
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                        <strong>Educational Disclaimer:</strong> This article is for educational and informational purposes only and does not constitute medical advice.
                    </div>

                    <Link href="/resources" className="inline-block text-sm font-semibold text-[#087E83] hover:underline">
                        &larr; Back to Resources
                    </Link>
                </div>
            </article>
        </PublicLayout>
    );
}
