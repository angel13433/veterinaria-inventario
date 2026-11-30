<?php

namespace App\Http\Middleware;

use App\Models\Insumo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'headerAlerts' => fn () => Cache::remember('header_alerts_v1', 60, function () {
                $stats = Insumo::selectRaw("
                    COUNT(*) FILTER (WHERE stock_actual <= stock_minimo) as bajo_stock,
                    COUNT(*) FILTER (WHERE fecha_vencimiento IS NOT NULL AND fecha_vencimiento <= ?) as por_vencer
                ", [now()->addDays(45)->toDateString()])->first();

                $bajoStock = (int) ($stats->bajo_stock ?? 0);
                $porVencer = (int) ($stats->por_vencer ?? 0);

                $items = [];
                if ($bajoStock > 0) {
                    $items[] = [
                        'id' => 'stock',
                        'title' => 'Stock crítico o bajo mínimo',
                        'detail' => "{$bajoStock} insumos requieren reposición",
                        'tone' => 'red',
                        'href' => '/insumos',
                    ];
                }
                if ($porVencer > 0) {
                    $items[] = [
                        'id' => 'vencimiento',
                        'title' => 'Lotes próximos a vencer',
                        'detail' => "{$porVencer} insumos vencen en los próximos 45 días",
                        'tone' => 'amber',
                        'href' => '/insumos',
                    ];
                }

                return $items;
            }),
        ];
    }
}
