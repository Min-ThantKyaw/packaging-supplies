<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminUserSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_and_updates_the_single_admin_account_idempotently(): void
    {
        config([
            'admin.email' => 'Owner@Example.com',
            'admin.password' => 'first-password',
        ]);

        $this->seed(AdminUserSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $user = User::query()->firstOrFail();
        $this->assertSame('owner@example.com', $user->email);
        $this->assertTrue($user->is_admin);
        $this->assertTrue(Hash::check('first-password', $user->password));

        config(['admin.password' => 'second-password']);
        $this->seed(AdminUserSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $user->refresh();
        $this->assertTrue(Hash::check('second-password', $user->password));
    }

    public function test_it_skips_when_credentials_are_blank(): void
    {
        config([
            'admin.email' => '',
            'admin.password' => '',
        ]);

        $this->artisan('db:seed', ['--class' => AdminUserSeeder::class])
            ->expectsOutputToContain('Skipping admin user')
            ->assertSuccessful();

        $this->assertDatabaseCount('users', 0);
    }
}
