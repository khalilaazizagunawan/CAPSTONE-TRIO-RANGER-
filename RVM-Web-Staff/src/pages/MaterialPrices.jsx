import { useEffect, useState } from "react";
import client from "../api/client";

export default function MaterialPrices() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    material_name: "",
    price_per_kg: "",
    is_active: true,
  });

  const fetchPrices = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await client.get("/material-prices");
      setPrices(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data harga material."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const resetForm = () => {
    setForm({
      material_name: "",
      price_per_kg: "",
      is_active: true,
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        material_name: form.material_name.trim(),
        price_per_kg: Number(form.price_per_kg),
        is_active: form.is_active,
      };

      if (editingId) {
        await client.put(`/material-prices/${editingId}`, payload);
      } else {
        await client.post("/material-prices", payload);
      }

      resetForm();
      await fetchPrices();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
              "Gagal menyimpan harga material."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      material_name: item.material_name,
      price_per_kg: item.price_per_kg,
      is_active: item.is_active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Hapus harga material "${item.material_name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await client.delete(`/material-prices/${item.id}`);
      await fetchPrices();
      if (editingId === item.id) resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal menghapus harga material."
      );
    }
  };

  const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Harga Jual Material
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola harga jual setiap jenis material per kilogram.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          {editingId ? "Edit Harga Material" : "Tambah Harga Material"}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Nama Material
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={form.material_name}
              onChange={(e) =>
                setForm({ ...form, material_name: e.target.value })
              }
              placeholder="Contoh: Plastik PET"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Harga per Kg (Rp)
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={form.price_per_kg}
              onChange={(e) =>
                setForm({ ...form, price_per_kg: e.target.value })
              }
              placeholder="Contoh: 3500"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={String(form.is_active)}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_active: e.target.value === "true",
                })
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            >
              <option value="true">Aktif</option>
              <option value="false">Tidak Aktif</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving
              ? "Menyimpan..."
              : editingId
                ? "Simpan Perubahan"
                : "Tambah Harga"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-800">
            Daftar Harga Material
          </h2>
        </div>

        {loading ? (
          <p className="p-5 text-sm text-gray-500">
            Memuat data harga material...
          </p>
        ) : prices.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">
            Belum ada data harga material.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3">No.</th>
                  <th className="px-5 py-3">Material</th>
                  <th className="px-5 py-3">Harga / Kg</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {prices.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">{index + 1}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">
                      {item.material_name}
                    </td>
                    <td className="px-5 py-3">
                      {formatRupiah(item.price_per_kg)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.is_active ? "Aktif" : "Tidak Aktif"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="rounded-md bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded-md bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-200"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
