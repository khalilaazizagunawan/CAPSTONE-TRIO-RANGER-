<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => array_values(array_filter([
        env('FRONTEND_URL', 'http://192.168.1.4:5173'),
        env('USER_FRONTEND_URL', 'http://192.168.1.4:5174'),
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
    ])),
    // Permit Vite's LAN origin when the laptop's IPv4 changes within private ranges.
    'allowed_origins_patterns' => [
        '#^https?://localhost:\\d+$#',
        '#^https?://127\\.0\\.0\\.1:\\d+$#',
        '#^https?://192\\.168\\.\\d{1,3}\\.\\d{1,3}:\\d+$#',
        '#^https?://10\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}:\\d+$#',
        '#^https?://172\\.(1[6-9]|2\\d|3[0-1])\\.\\d{1,3}\\.\\d{1,3}:\\d+$#',
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
