<?php

namespace App\Models;

use App\Casts\PostgresArray;
use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    use HasCuid;

    protected $table = 'Review';
    public $timestamps = false;

    protected $fillable = [
        'id', 'productId', 'name', 'contact', 'phone', 'email',
        'rating', 'comment', 'images', 'approved',
    ];

    protected $casts = [
        'rating' => 'int',
        'approved' => 'bool',
        'images' => PostgresArray::class,
        'createdAt' => 'datetime',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'productId');
    }
}