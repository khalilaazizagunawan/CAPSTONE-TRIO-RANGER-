<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
return new class extends Migration {
 public function up(): void {
  Schema::table('users', function (Blueprint $table) { $table->string('user_number', 24)->nullable()->unique()->after('id'); });
  DB::table('users')->orderBy('id')->get(['id'])->each(function ($user) { DB::table('users')->where('id',$user->id)->update(['user_number'=>'USR-'.str_pad((string)$user->id,6,'0',STR_PAD_LEFT)]); });
 }
 public function down(): void { Schema::table('users', function (Blueprint $table) { $table->dropUnique(['user_number']); $table->dropColumn('user_number'); }); }
};
