<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ErrorEnvelopeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware('api')->group(function () {
            Route::middleware('auth:sanctum')
                ->get('/api/test/protected', fn () => response()->json(['ok' => true]));

            Route::middleware(['auth:sanctum', 'admin'])
                ->get('/api/test/admin', fn () => response()->json(['ok' => true]));

            Route::get('/api/test/missing', fn () => abort(404, 'Order not found.'));

            Route::post('/api/test/validate', function (Request $request) {
                $request->validate(['name' => ['required', 'string']]);

                return response()->json(['ok' => true]);
            });

            Route::middleware('throttle:1,1')
                ->get('/api/test/throttled', fn () => response()->json(['ok' => true]));
        });
    }

    public function test_guests_receive_a_json_401_envelope(): void
    {
        $this->get('/api/test/protected')
            ->assertUnauthorized()
            ->assertHeader('content-type', 'application/json')
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_customers_receive_a_json_403_envelope(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/test/admin')
            ->assertForbidden()
            ->assertExactJson(['message' => 'Admin access required.']);
    }

    public function test_not_found_errors_use_the_envelope(): void
    {
        $this->getJson('/api/test/missing')
            ->assertNotFound()
            ->assertExactJson(['message' => 'Order not found.']);
    }

    public function test_validation_errors_include_the_errors_map(): void
    {
        $this->postJson('/api/test/validate', [])
            ->assertUnprocessable()
            ->assertJsonStructure(['message', 'errors' => ['name']])
            ->assertJsonValidationErrors('name');
    }

    public function test_rate_limited_requests_use_the_envelope(): void
    {
        $this->getJson('/api/test/throttled')->assertOk();

        $this->getJson('/api/test/throttled')
            ->assertStatus(429)
            ->assertHeader('retry-after')
            ->assertJsonStructure(['message']);
    }

    public function test_api_errors_are_json_without_an_accept_header(): void
    {
        $this->get('/api/test/missing')
            ->assertNotFound()
            ->assertHeader('content-type', 'application/json');
    }
}
