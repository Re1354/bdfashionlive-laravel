<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use App\Support\Permissions;
use App\Support\Cuid;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'remember_token' => Str::random(10),
            ]
        );

        $adminEmail = trim((string) env('ADMIN_EMAIL', ''));
        $adminPassword = (string) env('ADMIN_PASSWORD', '');

        if ($adminEmail !== '' && $adminPassword !== '' && Schema::hasTable('AdminUser')) {
            $attrs = [
                'name' => (string) env('ADMIN_NAME', 'Owner'),
                'phone' => null,
                'passwordHash' => Hash::make($adminPassword),
                'role' => 'owner',
                'permissions' => json_encode(Permissions::ALL),
                'active' => true,
            ];

            $existing = AdminUser::where('email', $adminEmail)->first();
            if ($existing) {
                $existing->fill($attrs);
                $existing->save();
            } else {
                AdminUser::create(array_merge(['id' => Cuid::generate(), 'email' => $adminEmail], $attrs));
            }
        }
    }
}
