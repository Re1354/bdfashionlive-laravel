<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasCuid;

    protected $table = 'Order';
    public $timestamps = false;

    protected $fillable = [
        'id', 'name', 'phone', 'address', 'shipping',
        'subtotal', 'shippingCost', 'total', 'status',
    ];

    protected $casts = [
        'subtotal' => 'int',
        'shippingCost' => 'int',
        'total' => 'int',
        'createdAt' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'orderId');
    }
}