<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Document;
use App\Models\DocumentPermission;
use App\Models\DocumentVersion;
use App\Models\Folder;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $org = Organization::create([
            'name'          => 'Acme Corporation',
            'slug'          => 'acme-corp',
            'storage_limit' => 10 * 1024 * 1024 * 1024, // 10 GB
        ]);

        $roles = [
            ['name' => 'Sarah Chen',     'email' => 'superadmin@clouddocs.test', 'role' => 'super_admin'],
            ['name' => 'David Kim',      'email' => 'admin@clouddocs.test',      'role' => 'admin'],
            ['name' => 'Maria Lopez',    'email' => 'manager@clouddocs.test',    'role' => 'manager'],
            ['name' => 'James Wright',   'email' => 'staff@clouddocs.test',      'role' => 'staff'],
            ['name' => 'Emma Watson',    'email' => 'viewer@clouddocs.test',     'role' => 'viewer'],
        ];

        $users = collect($roles)->map(fn ($r) => User::create([
            'organization_id' => $org->id,
            'name'            => $r['name'],
            'email'           => $r['email'],
            'password'        => Hash::make('password'),
            'role'            => $r['role'],
            'status'          => 'active',
            'avatar_url'      => 'https://i.pravatar.cc/150?u=' . urlencode($r['email']),
        ]));

        $superAdmin = $users[0];
        $manager = $users[2];
        $staff = $users[3];
        $viewer = $users[4];

        // Folders
        $folderNames = ['Finance', 'Human Resources', 'Marketing', 'Engineering', 'Legal'];
        $folders = collect($folderNames)->map(fn ($name) => Folder::create([
            'organization_id' => $org->id,
            'name'            => $name,
            'owner_id'        => $manager->id,
            'path'            => $name,
        ]));
        // A nested subfolder
        Folder::create([
            'organization_id' => $org->id,
            'name'            => '2026 Reports',
            'parent_id'       => $folders[0]->id,
            'owner_id'        => $manager->id,
            'path'            => 'Finance/2026 Reports',
        ]);

        // Sample documents with REAL files on the private disk so preview/download work.
        $samples = [
            ['title' => 'Q4 Financial Report',        'ext' => 'txt', 'folder' => 0, 'owner' => $manager],
            ['title' => 'Employee Handbook',          'ext' => 'txt', 'folder' => 1, 'owner' => $superAdmin],
            ['title' => 'Brand Guidelines',           'ext' => 'txt', 'folder' => 2, 'owner' => $staff],
            ['title' => 'API Architecture Overview',  'ext' => 'txt', 'folder' => 3, 'owner' => $staff],
            ['title' => 'Vendor Contract Template',   'ext' => 'txt', 'folder' => 4, 'owner' => $manager],
            ['title' => 'Marketing Budget 2026',      'ext' => 'csv', 'folder' => 2, 'owner' => $manager],
            ['title' => 'Sprint Planning Notes',      'ext' => 'txt', 'folder' => 3, 'owner' => $staff],
            ['title' => 'Onboarding Checklist',       'ext' => 'csv', 'folder' => 1, 'owner' => $superAdmin],
        ];

        $tagPool = ['confidential', 'draft', 'final', '2026', 'internal', 'shared', 'important'];

        foreach ($samples as $i => $s) {
            $content = $s['ext'] === 'csv'
                ? "Item,Amount,Owner\nCampaign A,12000,Marketing\nCampaign B,8500,Marketing\nTooling,4200,Eng\n"
                : "# {$s['title']}\n\nThis is a sample document seeded for CloudDocs Pro.\nGenerated for demonstration purposes.\n\nSection 1\n---------\nLorem ipsum dolor sit amet, consectetur adipiscing elit.\n";

            $size = strlen($content);
            $doc = Document::create([
                'organization_id' => $org->id,
                'folder_id'       => $folders[$s['folder']]->id,
                'owner_id'        => $s['owner']->id,
                'title'           => $s['title'],
                'file_name'       => Str::slug($s['title']) . '.' . $s['ext'],
                'file_path'       => '',
                'file_type'       => $s['ext'],
                'mime_type'       => $s['ext'] === 'csv' ? 'text/csv' : 'text/plain',
                'file_size'       => $size,
                'description'     => 'Seeded sample document for demonstration.',
                'tags'            => collect($tagPool)->shuffle()->take(2)->values()->all(),
                'visibility'      => $i % 3 === 0 ? 'organization' : 'private',
                'status'          => 'active',
                'current_version' => 1,
            ]);

            $path = "organizations/{$org->id}/documents/{$doc->id}/" . Str::uuid() . '.' . $s['ext'];
            Storage::disk('documents')->put($path, $content);
            $doc->update(['file_path' => $path]);

            DocumentVersion::create([
                'document_id'    => $doc->id,
                'version_number' => 1,
                'file_name'      => $doc->file_name,
                'file_path'      => $path,
                'file_size'      => $size,
                'mime_type'      => $doc->mime_type,
                'uploaded_by'    => $s['owner']->id,
                'notes'          => 'Initial upload',
            ]);

            // Share a couple of docs explicitly with the viewer + staff.
            if ($i % 2 === 0) {
                DocumentPermission::create([
                    'document_id' => $doc->id,
                    'user_id'     => $viewer->id,
                    'permission'  => 'view',
                    'granted_by'  => $s['owner']->id,
                ]);
            }
            if ($i % 3 === 1) {
                DocumentPermission::create([
                    'document_id' => $doc->id,
                    'user_id'     => $staff->id,
                    'permission'  => 'edit',
                    'granted_by'  => $s['owner']->id,
                ]);
            }

            ActivityLog::create([
                'organization_id' => $org->id,
                'user_id'         => $s['owner']->id,
                'document_id'     => $doc->id,
                'action'          => 'document_uploaded',
                'metadata'        => ['title' => $doc->title],
                'ip_address'      => '127.0.0.1',
                'user_agent'      => 'Seeder',
                'created_at'      => now()->subDays(rand(0, 30))->subHours(rand(0, 23)),
            ]);
        }

        // A spread of activity log entries for the audit trail page.
        $actions = ['document_downloaded', 'document_shared', 'user_logged_in', 'folder_created', 'document_renamed'];
        foreach (range(1, 25) as $n) {
            ActivityLog::create([
                'organization_id' => $org->id,
                'user_id'         => $users->random()->id,
                'action'          => $actions[array_rand($actions)],
                'metadata'        => ['note' => 'Seeded activity'],
                'ip_address'      => '192.168.1.' . rand(2, 254),
                'user_agent'      => 'Mozilla/5.0 (CloudDocs Seeder)',
                'created_at'      => now()->subDays(rand(0, 30))->subMinutes(rand(0, 1440)),
            ]);
        }

        $this->command->info('Seeded org "Acme Corporation" with 5 users (password: "password").');
    }
}
