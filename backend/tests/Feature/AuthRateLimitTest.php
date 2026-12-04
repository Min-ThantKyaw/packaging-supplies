<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthRateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_is_throttled_per_email_and_ip(): void
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'secret-password',
        ]);

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'buyer@example.com',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/login', [
            'email' => 'buyer@example.com',
            'password' => 'secret-password',
        ])
            ->assertTooManyRequests()
            ->assertHeader('Retry-After');
    }

    public function test_login_limit_does_not_block_another_email_from_the_same_ip(): void
    {
        User::factory()->create([
            'email' => 'first@example.com',
            'password' => 'secret-password',
        ]);
        User::factory()->create([
            'email' => 'second@example.com',
            'password' => 'secret-password',
        ]);

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'first@example.com',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/login', [
            'email' => 'second@example.com',
            'password' => 'secret-password',
        ])->assertOk();
    }

    public function test_register_is_throttled_per_ip(): void
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->postJson('/api/register', [
                'name' => "Customer {$attempt}",
                'email' => "customer{$attempt}@example.com",
                'password' => 'secret-password',
                'password_confirmation' => 'secret-password',
            ])->assertCreated();
        }

        $this->postJson('/api/register', [
            'name' => 'Customer 6',
            'email' => 'customer6@example.com',
            'password' => 'secret-password',
            'password_confirmation' => 'secret-password',
        ])->assertTooManyRequests();
    }

    public function test_expired_tokens_are_rejected(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('spa');

        $token->accessToken->forceFill(['expires_at' => now()->subMinute()])->save();

        $this->withToken($token->plainTextToken)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_login_failures_use_human_readable_copy(): void
    {
        $this->postJson('/api/login', [
            'email' => 'missing@example.com',
            'password' => 'secret-password',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');
    }
}
