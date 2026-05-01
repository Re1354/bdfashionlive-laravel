<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasCuid;

    protected $table = 'Product';

    const CREATED_AT = 'createdAt';
    const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'id', 'name', 'slug', 'code', 'price', 'oldPrice', 'onSale',
        'description', 'featured', 'categoryId',
        'flashOfferEnabled', 'flashOfferEndsAt',
        'soldCounterEnabled', 'soldCounterText',
    ];

    protected $casts = [
        'price' => 'int',
        'oldPrice' => 'int',
        'onSale' => 'bool',
        'featured' => 'bool',
        'flashOfferEnabled' => 'bool',
        'flashOfferEndsAt' => 'datetime',
        'soldCounterEnabled' => 'bool',
        'createdAt' => 'datetime',
        'updatedAt' => 'datetime',
    ];

    public function category(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Category::class, 'categoryId');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class, 'productId')->orderBy('order');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class, 'productId');
    }
}