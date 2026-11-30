<?php

namespace App\Http\Controllers;

use App\Models\Docente;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DocenteController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();

        $docentes = Docente::query()
            ->withCount('proyectos')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $term = '%'.mb_strtolower($search).'%';

                $query->where(function (Builder $query) use ($term): void {
                    $query->whereRaw('LOWER(nombre) LIKE ?', [$term])
                        ->orWhereRaw('LOWER(apellido) LIKE ?', [$term])
                        ->orWhereRaw('LOWER(cedula) LIKE ?', [$term])
                        ->orWhereRaw('LOWER(email) LIKE ?', [$term]);
                });
            })
            ->when($status === 'activo', fn (Builder $query): Builder => $query->where('activo', true))
            ->when($status === 'inactivo', fn (Builder $query): Builder => $query->where('activo', false))
            ->orderBy('apellido')
            ->orderBy('nombre')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Docentes/Index', [
            'docentes' => $docentes,
            'filters' => [
                'search' => $search,
                'status' => in_array($status, ['activo', 'inactivo'], true) ? $status : '',
            ],
            'stats' => [
                'total' => Docente::count(),
                'activos' => Docente::where('activo', true)->count(),
                'inactivos' => Docente::where('activo', false)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());
        $validated['activo'] ??= true;
        Docente::create($validated);

        return back()->with('success', 'Docente registrado correctamente.');
    }

    public function update(Request $request, Docente $docente): RedirectResponse
    {
        $validated = $request->validate($this->rules($docente));
        $docente->update($validated);

        return back()->with('success', 'Datos del docente actualizados correctamente.');
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    private function rules(?Docente $docente = null): array
    {
        $cedulaRule = Rule::unique('docentes', 'cedula');
        $emailRule = Rule::unique('docentes', 'email');

        if ($docente) {
            $cedulaRule->ignore($docente->getKey());
            $emailRule->ignore($docente->getKey());
        }

        return [
            'nombre' => ['required', 'string', 'max:100'],
            'apellido' => ['required', 'string', 'max:100'],
            'cedula' => ['required', 'string', 'max:30', $cedulaRule],
            'email' => ['nullable', 'email', 'max:255', $emailRule],
            'telefono' => ['nullable', 'string', 'max:40'],
            'titulo_academico' => ['nullable', 'string', 'max:150'],
            'especialidad' => ['nullable', 'string', 'max:150'],
            'activo' => ['sometimes', 'boolean'],
        ];
    }
}
