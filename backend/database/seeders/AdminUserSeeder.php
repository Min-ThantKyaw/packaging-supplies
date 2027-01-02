<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = strtolower(trim((string) config('admin.email')));
        $password = (string) config('admin.password');

        if ($email === '' || $password === '') {
            $this->command?->warn(
                'Skipping admin user: set ADMIN_EMAIL and ADMIN_PASSWORD in the environment.'
            );

            return;
        }

        $user = User::query()->firstOrNew(['email' => $email]);
        $user->name = $user->name ?: 'Shop Owner';
        $user->password = Hash::make($password);
        $user->is_admin = true;
        $user->save();
    }
}
