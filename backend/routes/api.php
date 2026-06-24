<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\AdminSettingsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\FolderController;
use App\Http\Controllers\ShareController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VersionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public auth routes
|--------------------------------------------------------------------------
*/
// Tight limit on credential/abuse-prone endpoints (the api group already throttles everything at 60/min).
Route::middleware('throttle:6,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

/*
|--------------------------------------------------------------------------
| Authenticated routes (Sanctum bearer token)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/recent-documents', [DashboardController::class, 'recentDocuments']);
    Route::get('/dashboard/recent-activity', [DashboardController::class, 'recentActivity']);
    Route::get('/dashboard/charts', [DashboardController::class, 'charts']);

    // Documents
    Route::get('/documents', [DocumentController::class, 'index']);
    Route::post('/documents', [DocumentController::class, 'store']);
    Route::get('/documents/{document}', [DocumentController::class, 'show']);
    Route::put('/documents/{document}', [DocumentController::class, 'update']);
    Route::delete('/documents/{document}', [DocumentController::class, 'destroy']);
    Route::post('/documents/{document}/restore', [DocumentController::class, 'restore']);
    Route::delete('/documents/{document}/permanent', [DocumentController::class, 'forceDelete']);
    Route::get('/documents/{document}/download', [DocumentController::class, 'download']);
    Route::get('/documents/{document}/preview', [DocumentController::class, 'preview']);

    // Favorites
    Route::post('/documents/{document}/favorite', [FavoriteController::class, 'store']);
    Route::delete('/documents/{document}/favorite', [FavoriteController::class, 'destroy']);

    // Versions
    Route::get('/documents/{document}/versions', [VersionController::class, 'index']);
    Route::post('/documents/{document}/versions', [VersionController::class, 'store']);
    Route::post('/documents/{document}/versions/{version}/restore', [VersionController::class, 'restore']);

    // Comments
    Route::post('/documents/{document}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

    // Organization members (for sharing pickers)
    Route::get('/organization/members', [UserController::class, 'members']);

    // Sharing & permissions
    Route::get('/shared', [ShareController::class, 'sharedWithMe']);
    Route::post('/documents/{document}/share', [ShareController::class, 'share']);
    Route::post('/documents/{document}/permissions', [ShareController::class, 'share']);
    Route::put('/document-permissions/{documentPermission}', [ShareController::class, 'updatePermission']);
    Route::delete('/document-permissions/{documentPermission}', [ShareController::class, 'revoke']);

    // Folders
    Route::get('/folders', [FolderController::class, 'index']);
    Route::post('/folders', [FolderController::class, 'store']);
    Route::get('/folders/{folder}', [FolderController::class, 'show']);
    Route::put('/folders/{folder}', [FolderController::class, 'update']);
    Route::delete('/folders/{folder}', [FolderController::class, 'destroy']);
    Route::post('/folders/{folder}/restore', [FolderController::class, 'restore']);

    // Activity logs
    Route::get('/activity-logs', [ActivityLogController::class, 'index']);

    // Admin
    Route::prefix('admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users/invite', [UserController::class, 'invite']);
        Route::put('/users/{user}/role', [UserController::class, 'updateRole']);
        Route::put('/users/{user}/disable', [UserController::class, 'disable']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::get('/settings', [AdminSettingsController::class, 'show']);
        Route::put('/settings', [AdminSettingsController::class, 'update']);
        Route::get('/storage', [AdminSettingsController::class, 'storage']);
    });
});
