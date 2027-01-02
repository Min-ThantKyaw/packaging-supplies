<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_login_and_receive_a_bearer_token(): void
    {
        $user = User::factory()->admin()->create([
            'name' => 'Owner',
            'email' => 'owner@example.com',
            'password' => Hash::make('secret-password'),
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'OWNER@example.com',
            'password' => 'secret-password',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.name', 'Owner')
            ->assertJsonPath('data.user.email', 'owner@example.com')
            ->assertJsonStructure([
                'data' => [
                    'token',
                    'token_type',
                    'user' => ['id', 'name', 'email', 'created_at', 'updated_at'],
                ],
            ])
            ->assertJsonMissingPath('data.user.password')
            ->assertJsonMissingPath('data.user.is_admin');

        $this->assertStringContainsString('|', $response->json('data.token'));
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_invalid_credentials_return_422_without_leaking_whether_email_exists(): void
    {
        User::factory()->admin()->create([
            'email' => 'owner@example.com',
            'password' => Hash::make('secret-password'),
        ]);

        $wrongPassword = $this->postJson('/api/login', [
            'email' => 'owner@example.com',
            'password' => 'wrong-password',
        ]);

        $unknownEmail = $this->postJson('/api/login', [
            'email' => 'nobody@example.com',
            'password' => 'secret-password',
        ]);

        $wrongPassword->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');
        $unknownEmail->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'These credentials do not match our records.');
    }

    public function test_login_validates_required_fields(): void
    {
        $this->postJson('/api/login', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_me_requires_a_valid_token_and_returns_the_user(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();

        $user = User::factory()->admin()->create(['email' => 'owner@example.com']);
        $token = $user->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', 'owner@example.com')
            ->assertJsonMissingPath('data.password');
    }

    public function test_logout_revokes_only_the_current_token(): void
    {
        $user = User::factory()->admin()->create();
        $first = $user->createToken('first');
        $second = $user->createToken('second');

        $this->withHeader('Authorization', 'Bearer '.$first->plainTextToken)
            ->postJson('/api/logout')
            ->assertNoContent();

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $first->accessToken->id]);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $second->accessToken->id]);

        // Clear the in-process guard cache so the next request re-reads the token.
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$first->plainTextToken)
            ->getJson('/api/me')
            ->assertUnauthorized();

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$second->plainTextToken)
            ->getJson('/api/me')
            ->assertOk();
    }

    public function test_logout_requires_authentication(): void
    {
        $this->postJson('/api/logout')->assertUnauthorized();
    }

    public function test_expired_token_is_rejected(): void
    {
        $user = User::factory()->admin()->create();
        $newToken = $user->createToken('expired');
        $newToken->accessToken->forceFill(['expires_at' => now()->subMinute()])->save();

        $this->withHeader('Authorization', 'Bearer '.$newToken->plainTextToken)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_invalid_or_revoked_token_is_rejected(): void
    {
        $this->withHeader('Authorization', 'Bearer 999|not-a-real-token')
            ->getJson('/api/me')
            ->assertUnauthorized();
    }
}
