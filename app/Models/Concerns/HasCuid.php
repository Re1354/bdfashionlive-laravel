<?php

namespace App\Models\Concerns;

use App\Support\Cuid;

trait HasCuid
{
    public static function bootHasCuid(): void
    {
        static::creating(function ($model) {
            $key = $model->getKeyName();
            if (empty($model->{$key})) {
                $model->{$key} = Cuid::generate();
            }
        });
    }

    public function initializeHasCuid(): void
    {
        $this->incrementing = false;
        $this->keyType = 'string';
    }
}