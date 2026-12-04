<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoCustomerSeeder extends Seeder
{
    /**
     * Create or update the storefront test customer.
     *
     * Restricted to the local environment: the defaults are well-known
     * placeholders, so seeding them anywhere else would create an account
     * anyone could sign in to.
     */
    public function run(): void
    {
        if (! app()->environment('local')) {
            $this->command?->warn('Skipping the demo customer outside the local environment.');

            return;
        }

        $email = env('DEMO_CUSTOMER_EMAIL') ?: 'customer@example.com';
        $password = env('DEMO_CUSTOMER_PASSWORD') ?: 'password';

        $user = User::firstOrNew(['email' => $email]);

        $user->forceFill([
            'name' => $user->name ?? 'Demo Customer',
            'email_verified_at' => $user->email_verified_at ?? now(),
            'password' => $password,
            'role' => UserRole::Customer,
        ])->save();
    }
}
