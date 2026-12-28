<?php

namespace Tests\Feature\Admin;

use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_user_is_created_when_credentials_are_configured(): void
    {
        config([
            'shop.admin.name' => 'Store Owner',
            'shop.admin.email' => 'owner@example.com',
            'shop.admin.password' => 'StrongPass123',
        ]);

        $this->seed(AdminUserSeeder::class);

        $this->assertDatabaseHas('users', [
            'name' => 'Store Owner',
            'email' => 'owner@example.com',
            'role' => 'admin',
        ]);
    }

    public function test_seeder_skips_when_credentials_are_not_configured(): void
    {
        config([
            'shop.admin.email' => null,
            'shop.admin.password' => null,
        ]);

        $this->seed(AdminUserSeeder::class);

        $this->assertDatabaseCount('users', 0);
    }
}
