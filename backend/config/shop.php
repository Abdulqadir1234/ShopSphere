<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Initial Admin Account
    |--------------------------------------------------------------------------
    |
    | Used by AdminUserSeeder to create the first administrator. Leave the
    | values empty to skip seeding until you are ready to configure one.
    |
    */

    'admin' => [
        'name' => env('ADMIN_NAME', 'ShopSphere Admin'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

];
