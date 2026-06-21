<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\DocumentComment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function store(Request $request, Document $document): JsonResponse
    {
        $this->authorize('comment', $document);

        $data = $request->validate(['content' => ['required', 'string', 'max:2000']]);

        $comment = DocumentComment::create([
            'document_id' => $document->id,
            'user_id'     => $request->user()->id,
            'content'     => $data['content'],
        ]);

        return response()->json(['comment' => $comment->load('user')], 201);
    }

    public function destroy(Request $request, DocumentComment $comment): JsonResponse
    {
        abort_unless(
            $comment->user_id === $request->user()->id || $request->user()->isAdmin(),
            403,
            'You cannot delete this comment.'
        );
        $comment->delete();

        return response()->json(['message' => 'Comment deleted.']);
    }
}
