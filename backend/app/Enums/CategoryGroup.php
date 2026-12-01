<?php

namespace App\Enums;

enum CategoryGroup: string
{
    case MailersEnvelopes = 'mailers-envelopes';
    case BoxesCartons = 'boxes-cartons';
    case BagsPouches = 'bags-pouches';
    case ProtectiveTapes = 'protective-tapes';

    public function label(): string
    {
        return match ($this) {
            self::MailersEnvelopes => 'Mailers & Envelopes',
            self::BoxesCartons => 'Boxes & Cartons',
            self::BagsPouches => 'Bags & Pouches',
            self::ProtectiveTapes => 'Protective & Tapes',
        };
    }
}
