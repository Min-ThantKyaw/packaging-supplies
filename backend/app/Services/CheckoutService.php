<?php

namespace App\Services;

/**
 * Turns a cart into an order: locks the variant rows, verifies stock, writes
 * `sale` movements and snapshots prices and costs in one transaction (F24).
 */
final class CheckoutService
{
    //
}
