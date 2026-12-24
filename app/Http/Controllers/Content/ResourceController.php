<?php

namespace App\Http\Controllers\Content;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ResourceController extends Controller
{
    public function index(Request $request): Response
    {
        $categorySlug = trim((string) $request->query('category', ''));
        $q = trim((string) $request->query('q', ''));

        $posts = DB::table('posts')
            ->leftJoin('categories', 'posts.category_id', '=', 'categories.id')
            ->where('posts.status', 'published')
            ->when($categorySlug !== '', fn ($query) => $query->where('categories.slug', $categorySlug))
            ->when($q !== '', fn ($query) => $query->where('posts.title', 'like', "%{$q}%"))
            ->orderByDesc('posts.published_at')
            ->get(['posts.id', 'posts.slug', 'posts.title', 'posts.excerpt', 'posts.author_name', 'posts.read_minutes', 'posts.published_at', 'categories.name as category_name', 'categories.slug as category_slug']);

        $categories = DB::table('categories')->orderBy('name')->get(['id', 'slug', 'name']);

        return Inertia::render('Public/Resources', [
            'posts' => $posts,
            'categories' => $categories,
            'filters' => ['category' => $categorySlug, 'q' => $q],
        ]);
    }

    public function show(string $slug): Response
    {
        $post = DB::table('posts')
            ->leftJoin('categories', 'posts.category_id', '=', 'categories.id')
            ->where('posts.slug', $slug)
            ->where('posts.status', 'published')
            ->first(['posts.*', 'categories.name as category_name']);

        abort_unless($post !== null, 404);

        return Inertia::render('Public/ResourceArticle', [
            'post' => $post,
        ]);
    }

    public function sitemap(): HttpResponse
    {
        $urls = [
            url('/'),
            url('/solutions/pharma'),
            url('/pricing'),
            url('/marketplace'),
            url('/directory'),
            url('/resources'),
            url('/about'),
            url('/contact'),
        ];

        $posts = DB::table('posts')->where('status', 'published')->pluck('slug');
        foreach ($posts as $slug) {
            $urls[] = url('/resources/'.$slug);
        }

        $products = DB::table('products')->where('status', 'published')->pluck('slug');
        foreach ($products as $slug) {
            $urls[] = url('/products/'.$slug);
        }

        $listings = DB::table('listings')->where('status', 'approved')->pluck('slug');
        foreach ($listings as $slug) {
            $urls[] = url('/companies/'.$slug);
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
        foreach ($urls as $u) {
            $xml .= '<url><loc>'.e($u).'</loc></url>';
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
