<?php

namespace App\Support;

class CsvSanitizer
{
    public static function cell(mixed $value): string
    {
        $str = (string) ($value ?? '');
        if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$str;
        }
        return $str;
    }
}
