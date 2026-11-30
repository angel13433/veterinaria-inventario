<?php

namespace App\Http\Controllers;

use App\Models\ProyectoCoordinacion;
use App\Models\ProyectoDocumento;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProyectoDocumentoController extends Controller
{
    public function download(ProyectoCoordinacion $proyecto, ProyectoDocumento $documento): StreamedResponse
    {
        $disk = Storage::disk('local');
        abort_unless($disk->exists($documento->ruta), 404);

        return $disk->download($documento->ruta, $documento->nombre_original);
    }
}
