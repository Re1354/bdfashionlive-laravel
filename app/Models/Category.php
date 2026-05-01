<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasCuid;

    protected $table = 'Category';
    public $timestamps = false;

    protected $fillable = ['id', 'name', 'slug', 'order', 'createdAt'];

    protected $casts = [
        'order' => 'int',
        'createdAt' => 'datetime',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'categoryId');
    }
}