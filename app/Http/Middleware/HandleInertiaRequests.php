<?php

namespace App\Http\Middleware;

use App\Models\ConfiguracionSistema;
use Illuminate\Http\Request;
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
            'appConfig' => fn (): array => ConfiguracionSistema::current()->only([
                'institucion_nombre',
                'nombre_programa',
                'sede',
                'correo_contacto',
                'telefono_contacto',
                'color_acento',
                'formato_fecha',
            ]),
        ];
    }
}
