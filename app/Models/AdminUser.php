<?php

namespace App\Models;

use App\Models\Concerns\HasCuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AdminUser extends Model
{
    use HasCuid;

    protected $table = 'AdminUser';

    const CREATED_AT = 'createdAt';
    const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'id', 'name', 'email', 'phone', 'passwordHash',
        'role', 'permissions', 'active',
    ];

    protected $hidden = ['passwordHash'];

    protected $casts = [
        'active' => 'bool',
        'createdAt' => 'datetime',
        'updatedAt' => 'datetime',
    ];

    public function sessions(): HasMany
    {
        return $this->hasMany(AdminSession::class, 'userId');
    }

    public function permissionsArray(): array
    {
        $raw = $this->permissions ?? '[]';
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? array_values(array_filter($decoded, 'is_string')) : [];
    }
}