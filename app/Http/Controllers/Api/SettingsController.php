<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['settings' => SiteSetting::getDefault()]);
    }

    public function update(Request $request): JsonResponse
    {
        $settings = SiteSetting::getDefault();

        $stringFields = [
            'logoUrl', 'siteName', 'heroMessage', 'facebookUrl', 'footerAbout',
            'instagramUrl', 'youtubeUrl', 'whatsappUrl',
        ];
        foreach ($stringFields as $field) {
            if ($request->has($field)) {
                $settings->{$field} = $this->stringOrNull($request->input($field));
            }
        }

        $textFields = ['address', 'phone', 'supportEmail', 'newsletterText'];
        foreach ($textFields as $field) {
            if ($request->has($field)) {
                $settings->{$field} = (string) ($request->input($field) ?? '');
            }
        }

        if ($request->has('customerCareLinks')) {
            $links = $request->input('customerCareLinks');
            if (is_array($links)) {
                $clean = [];
                foreach ($links as $row) {
                    if (!is_array($row)) continue;
                    $label = isset($row['label']) ? trim((string) $row['label']) : '';
                    $url   = isset($row['url'])   ? trim((string) $row['url'])   : '';
                    if ($label === '' && $url === '') continue;
                    $clean[] = ['label' => $label, 'url' => $url];
                }
                $settings->customerCareLinks = $clean;
            }
        }

        if ($request->has('shippingInside')) {
            $settings->shippingInside = max(0, (int) $request->input('shippingInside'));
        }
        if ($request->has('shippingOutside')) {
            $settings->shippingOutside = max(0, (int) $request->input('shippingOutside'));
        }

        $hexRe = '/^#[0-9a-fA-F]{3,8}$/';
        $colorFields = ['primaryColor', 'primaryColorStrong', 'accentColor', 'backgroundColor', 'textColor'];
        foreach ($colorFields as $field) {
            if ($request->has($field)) {
                $val = (string) $request->input($field);
                if (preg_match($hexRe, $val)) {
                    $settings->{$field} = $val;
                }
            }
        }

        $settings->save();
        return response()->json(['settings' => $settings]);
    }

    private function stringOrNull(mixed $v): string
    {
        if ($v === null) return '';
        $s = (string) $v;
        return $s === '' ? '' : $s;
    }
}