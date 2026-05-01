<?php

namespace App\Support;

class Slugify
{
    public static function slug(string $input): string
    {
        $input = trim($input);
        if ($input === '') {
            return '';
        }

        $input = preg_replace('/\s+/u', '-', $input) ?? $input;
        $input = preg_replace('/[^\p{L}\p{N}\-]/u', '', $input) ?? $input;
        $input = strtolower($input);
        $input = preg_replace('/-+/', '-', $input) ?? $input;
        $input = trim($input, '-');

        return $input !== '' ? $input : 'item';
    }

    public static function unique(string $base, callable $exists): string
    {
        $slug = self::slug($base) ?: 'item';
        if (! $exists($slug)) {
            return $slug;
        }
        $i = 2;
        while ($exists($slug . '-' . $i)) {
            $i++;
        }
        return $slug . '-' . $i;
    }
}