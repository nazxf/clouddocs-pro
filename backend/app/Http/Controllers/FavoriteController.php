<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\DocumentFavorite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function store(Request $request, Document $document): JsonResponse
    {
        $this->authorize('view', $document);

        DocumentFavorite::firstOrCreate([
            'document_id' => $document->id,
            'user_id'     => $request->user()->id,
        ]);

        return response()->json(['message' => 'Added to favorites.']);
    }

    public function destroy(Request $request, Document $document): JsonResponse
    {
        DocumentFavorite::where('document_id', $document->id)
            ->where('user_id', $request->user()->id)
            ->delete();

        return response()->json(['message' => 'Removed from favorites.']);
    }
}
