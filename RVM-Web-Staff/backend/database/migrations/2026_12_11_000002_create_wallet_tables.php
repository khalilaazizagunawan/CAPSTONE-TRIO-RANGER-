<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  Schema::create('wallets', function (Blueprint $table) { $table->id(); $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete(); $table->decimal('balance',14,2)->default(0); $table->timestamps(); });
  Schema::create('wallet_transactions', function (Blueprint $table) { $table->id(); $table->foreignId('wallet_id')->constrained()->cascadeOnDelete(); $table->foreignId('waste_transaction_id')->nullable()->unique()->constrained('waste_transactions')->nullOnDelete(); $table->string('type',20); $table->decimal('amount',14,2); $table->decimal('balance_after',14,2); $table->string('description')->nullable(); $table->timestamps(); $table->index('created_at'); });
 }
 public function down(): void { Schema::dropIfExists('wallet_transactions'); Schema::dropIfExists('wallets'); }
};
