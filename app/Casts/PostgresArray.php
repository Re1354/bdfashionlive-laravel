<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

class PostgresArray implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): array
    {
        if ($value === null || $value === '' || $value === '{}') {
            return [];
        }
        if (is_array($value)) {
            return $value;
        }

        $literal = (string) $value;
        if ($literal[0] !== '{' || $literal[strlen($literal) - 1] !== '}') {
            return [];
        }

        $inner = substr($literal, 1, -1);
        if ($inner === '') {
            return [];
        }

        $items = [];
        $buffer = '';
        $inQuotes = false;
        $escaped = false;
        $len = strlen($inner);

        for ($i = 0; $i < $len; $i++) {
            $ch = $inner[$i];
            if ($escaped) {
                $buffer .= $ch;
                $escaped = false;
                continue;
            }
            if ($ch === '\\') {
                $escaped = true;
                continue;
            }
            if ($ch === '"') {
                $inQuotes = ! $inQuotes;
                continue;
            }
            if ($ch === ',' && ! $inQuotes) {
                $items[] = $buffer;
                $buffer = '';
                continue;
            }
            $buffer .= $ch;
        }
        $items[] = $buffer;

        return array_map(function ($item) {
            if ($item === 'NULL') {
                return null;
            }
            return $item;
        }, $items);
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): array
    {
        if ($value === null) {
            return [$key => '{}'];
        }
        if (! is_array($value)) {
            $value = [$value];
        }
        if (count($value) === 0) {
            return [$key => '{}'];
        }

        $escaped = array_map(function ($item) {
            if ($item === null) {
                return 'NULL';
            }
            $s = (string) $item;
            $s = str_replace('\\', '\\\\', $s);
            $s = str_replace('"', '\\"', $s);
            return '"' . $s . '"';
        }, $value);

        return [$key => '{' . implode(',', $escaped) . '}'];
    }
}