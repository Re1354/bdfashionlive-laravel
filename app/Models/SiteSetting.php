<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $table = 'SiteSetting';
    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'string';
    public $timestamps = false;

    protected $attributes = [
        'id' => 'default',
    ];

    protected $fillable = [
        'id', 'logoUrl', 'siteName', 'heroMessage', 'facebookUrl', 'footerAbout',
        'shippingInside', 'shippingOutside',
        'primaryColor', 'primaryColorStrong', 'accentColor', 'backgroundColor', 'textColor',
        'address', 'phone', 'supportEmail', 'newsletterText',
        'instagramUrl', 'youtubeUrl', 'whatsappUrl', 'customerCareLinks',
    ];

    protected $casts = [
        'shippingInside' => 'int',
        'shippingOutside' => 'int',
        'customerCareLinks' => 'array',
    ];

    public static function getDefault(): self
    {
        return self::firstOrCreate(['id' => 'default']);
    }
}