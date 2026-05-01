<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    use HasCuid;

    protected $table = 'OrderItem';
    public $timestamps = false;

    protected $fillable = [
        'id', 'orderId', 'productId', 'productName', 'productImage',
        'quantity', 'unitPrice',
    ];

    protected $casts = [
        'quantity' => 'int',
        'unitPrice' => 'int',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'orderId');
    }
}