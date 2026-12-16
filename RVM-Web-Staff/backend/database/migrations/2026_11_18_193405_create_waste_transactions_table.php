
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('waste_transactions', function (Blueprint $table) {
            $table->id();

            $table->string('transaction_code')->unique();

            // Relasi ke data utama
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->foreignId('rvm_machine_id')
                ->nullable()
                ->constrained('rvm_machines')
                ->nullOnDelete();

            $table->foreignId('material_price_id')
                ->nullable()
                ->constrained('material_prices')
                ->nullOnDelete();

            // Snapshot data saat transaksi dibuat
            $table->string('user_name')->nullable();
            $table->string('machine_name')->nullable();
            $table->string('material_name');

            // Data berat dan harga
            $table->decimal('weight_kg', 10, 3);
            $table->decimal('price_per_kg', 12, 2);
            $table->decimal('total_price', 14, 2);

            // pending, completed, failed
            $table->string('status')->default('pending');

            $table->timestamps();

            $table->index('status');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('waste_transactions');
    }
};
