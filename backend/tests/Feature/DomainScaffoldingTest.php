<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\StockMovementType;
use App\Http\Resources\Resource;
use App\Services\CheckoutService;
use App\Services\PurchaseService;
use App\Services\ReportService;
use App\Services\StockAdjustmentService;
use Tests\TestCase;

class DomainScaffoldingTest extends TestCase
{
    public function test_order_statuses_only_transition_along_the_map(): void
    {
        $expected = [
            'pending' => [OrderStatus::Confirmed, OrderStatus::Cancelled],
            'confirmed' => [OrderStatus::Processing, OrderStatus::Cancelled],
            'processing' => [OrderStatus::Shipped, OrderStatus::Cancelled],
            'shipped' => [OrderStatus::Completed],
            'completed' => [],
            'cancelled' => [],
        ];

        foreach ($expected as $status => $transitions) {
            $this->assertSame(
                $transitions,
                OrderStatus::from($status)->allowedTransitions(),
                "Transitions for [{$status}] do not match the map.",
            );
        }

        $this->assertTrue(OrderStatus::Pending->canTransitionTo(OrderStatus::Confirmed));
        $this->assertFalse(OrderStatus::Pending->canTransitionTo(OrderStatus::Shipped));
        $this->assertFalse(OrderStatus::Completed->canTransitionTo(OrderStatus::Pending));
        $this->assertFalse(OrderStatus::Processing->isFinal());
        $this->assertTrue(OrderStatus::Completed->isFinal());
        $this->assertTrue(OrderStatus::Cancelled->isFinal());
    }

    public function test_every_order_status_has_a_label(): void
    {
        foreach (OrderStatus::cases() as $status) {
            $this->assertNotSame('', $status->label());
        }
    }

    public function test_stock_movement_types_describe_their_direction(): void
    {
        $this->assertTrue(StockMovementType::Opening->isInbound());
        $this->assertTrue(StockMovementType::Purchase->isInbound());
        $this->assertTrue(StockMovementType::Sale->isOutbound());
        $this->assertFalse(StockMovementType::Adjustment->isInbound());
        $this->assertFalse(StockMovementType::Adjustment->isOutbound());

        foreach (StockMovementType::cases() as $type) {
            $this->assertNotSame('', $type->label());
        }
    }

    public function test_resources_wrap_output_in_data(): void
    {
        $this->assertSame('data', Resource::$wrap);
    }

    public function test_services_are_autoloadable(): void
    {
        $services = [
            CheckoutService::class,
            PurchaseService::class,
            StockAdjustmentService::class,
            ReportService::class,
        ];

        foreach ($services as $service) {
            $this->assertTrue(class_exists($service), "{$service} is not autoloadable.");
        }
    }
}
