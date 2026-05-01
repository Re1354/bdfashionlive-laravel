<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $settings = SiteSetting::getDefault();
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'site' => [
                'siteName' => $settings->siteName ?? 'Alponaa',
                'logoUrl' => $settings->logoUrl,
                'heroMessage' => $settings->heroMessage,
                'primaryColor' => $settings->primaryColor ?? '#ec0a75',
                'primaryColorStrong' => $settings->primaryColorStrong ?? '#c8006a',
                'accentColor' => $settings->accentColor ?? '#f59e0b',
                'backgroundColor' => $settings->backgroundColor ?? '#f5f5f7',
                'textColor' => $settings->textColor ?? '#121212',
            ],
        ];
    }
}
