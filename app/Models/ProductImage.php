<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductImage extends Model
{
    use HasCuid;

    protected $table = 'ProductImage';
    public $timestamps = false;

    protected $fillable = ['id', 'url', 'order', 'productId'];

    protected $casts = [
        'order' => 'int',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'productId');
    }
}