<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\DemoCustomerSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DemoCustomerSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        putenv('DEMO_CUSTOMER_EMAIL');
        putenv('DEMO_CUSTOMER_PASSWORD');

        parent::tearDown();
    }

    public function test_it_creates_the_demo_customer_locally(): void
    {
        $this->app['env'] = 'local';
        putenv('DEMO_CUSTOMER_EMAIL=shopper@example.com');
        putenv('DEMO_CUSTOMER_PASSWORD=pack-me-2026');

        $this->seed(DemoCustomerSeeder::class);

        $user = User::where('email', 'shopper@example.com')->firstOrFail();

        $this->assertSame('Demo Customer', $user->name);
        $this->assertSame(UserRole::Customer, $user->role);
        $this->assertFalse($user->isAdmin());
        $this->assertTrue(Hash::check('pack-me-2026', $user->password));
    }

    public function test_it_updates_an_existing_customer_without_duplicating(): void
    {
        $this->app['env'] = 'local';
        putenv('DEMO_CUSTOMER_EMAIL=shopper@example.com');
        putenv('DEMO_CUSTOMER_PASSWORD=first-secret');
        $this->seed(DemoCustomerSeeder::class);

        putenv('DEMO_CUSTOMER_PASSWORD=second-secret');
        $this->seed(DemoCustomerSeeder::class);

        $this->assertSame(1, User::where('email', 'shopper@example.com')->count());
        $this->assertTrue(Hash::check('second-secret', User::firstOrFail()->password));
    }

    public function test_it_skips_the_demo_customer_outside_local(): void
    {
        $this->app['env'] = 'testing';

        $this->seed(DemoCustomerSeeder::class);

        $this->assertSame(0, User::count());
    }
}
