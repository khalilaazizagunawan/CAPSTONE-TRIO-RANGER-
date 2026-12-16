<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration { public function up(): void { Schema::table('waste_transactions', function (Blueprint $table) { $table->string('source',20)->default('esp32')->after('status'); }); } public function down(): void { Schema::table('waste_transactions', function (Blueprint $table) { $table->dropColumn('source'); }); } };
