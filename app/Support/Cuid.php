<?php

namespace App\Support;

class Cuid
{
    private static int $counter = 0;

    public static function generate(): string
    {
        $timestamp = self::pad(base_convert((string) (int) (microtime(true) * 1000), 10, 36), 8);
        $counter = self::pad(base_convert((string) (self::$counter++ % (36 ** 4)), 10, 36), 4);
        $fingerprint = self::fingerprint();
        $random = self::randomBlock(8);

        return 'c' . $timestamp . $counter . $fingerprint . $random;
    }

    private static function pad(string $value, int $length): string
    {
        if (strlen($value) >= $length) {
            return substr($value, -$length);
        }
        return str_repeat('0', $length - strlen($value)) . $value;
    }

    private static function fingerprint(): string
    {
        $host = gethostname() ?: 'localhost';
        $hostHash = array_sum(array_map('ord', str_split($host))) + strlen($host) + 36;
        $pid = getmypid() ?: 1;
        return self::pad(base_convert((string) $pid, 10, 36), 2)
             . self::pad(base_convert((string) $hostHash, 10, 36), 2);
    }

    private static function randomBlock(int $length): string
    {
        $alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
        $out = '';
        for ($i = 0; $i < $length; $i++) {
            $out .= $alphabet[random_int(0, 35)];
        }
        return $out;
    }
}