<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class LegacyRedirectMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethod('GET')) {
            $path = '/'.ltrim($request->path(), '/');
            if ($path === '//') {
                $path = '/';
            }

            if (Schema::hasTable('redirects')) {
                $redirect = DB::table('redirects')->where('from_path', $path)->first();
                if ($redirect) {
                    return redirect($redirect->to_path, (int) $redirect->status_code);
                }
            }
        }

        return $next($request);
    }
}
