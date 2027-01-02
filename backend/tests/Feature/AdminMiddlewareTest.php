<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_get_401_on_admin_routes(): void
    {
        $this->getJson('/api/admin/ping')->assertUnauthorized();
    }

    public function test_authenticated_non_admin_gets_403_on_admin_routes(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        $token = $user->createToken('customer')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/admin/ping')
            ->assertForbidden();
    }

    public function test_authenticated_admin_can_access_admin_routes(): void
    {
        $user = User::factory()->admin()->create();
        $token = $user->createToken('admin')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/admin/ping')
            ->assertOk()
            ->assertJsonPath('data.status', 'ok');
    }
}
