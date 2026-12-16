import { useCallback, useEffect, useState } from "react";
import client from "../api/client";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await client.get("/transactions", {
        params: {
          search: search || undefined,
          status: status || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          page,
        },
      });

      setTransactions(response.data.data || []);
      setPagination({
        current_page: response.data.current_page || 1,
        last_page: response.data.last_page || 1,
        total: response.data.total || 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal mengambil data transaksi."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, dateFrom, dateTo, page]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value || 0));

  const formatWeight = (value) =>
    `${Number(value || 0).toLocaleString("id-ID", {
      maximumFractionDigits: 3,
    })} kg`;

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusClass = (value) => {
    switch (value) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const getStatusLabel = (value) => {
    switch (value) {
      case "completed":
        return "Berhasil";
      case "failed":
        return "Gagal";
      default:
        return "Menunggu";
    }
  };

  const handleStatusChange = async (transactionId, newStatus) => {
    const confirmed = window.confirm(
      `Ubah status transaksi menjadi "${getStatusLabel(newStatus)}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(transactionId);
      setError("");

      await client.patch(
        `/transactions/${transactionId}/status`,
        { status: newStatus }
      );

      await fetchTransactions();

      if (selectedTransaction?.id === transactionId) {
        setSelectedTransaction((current) =>
          current ? { ...current, status: newStatus } : null
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Gagal memperbarui status transaksi."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const resetFilter = () => {
    setSearch("");
    setStatus("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const totalWeight = transactions.reduce(
    (total, item) => total + Number(item.weight_kg || 0),
    0
  );

  const totalValue = transactions.reduce(
    (total, item) => total + Number(item.total_price || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Monitoring Transaksi RVM
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Pantau riwayat setoran sampah dari seluruh mesin RVM.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Transaksi Ditemukan
          </p>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {pagination.total}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Berat pada Halaman Ini
          </p>
          <h2 className="mt-2 text-2xl font-bold text-emerald-600">
            {formatWeight(totalWeight)}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Nilai pada Halaman Ini
          </p>
          <h2 className="mt-2 text-2xl font-bold text-blue-600">
            {formatRupiah(totalValue)}
          </h2>
        </div>
      </div>

      {/* Filter */}
      <form
        onSubmit={handleFilter}
        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-4 font-semibold text-gray-800">
          Filter Transaksi
        </h2>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Pencarian
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kode, pengguna, mesin..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              <option value="">Semua Status</option>
              <option value="pending">Menunggu</option>
              <option value="completed">Berhasil</option>
              <option value="failed">Gagal</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Terapkan Filter
          </button>

          <button
            type="button"
            onClick={resetFilter}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={fetchTransactions}
            className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>
      </form>

      {/* Transaction Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800">
            Riwayat Transaksi Setoran
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Menampilkan {transactions.length} data pada halaman ini.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Memuat data transaksi...
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-medium text-gray-700">
              Belum ada transaksi.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Data transaksi akan muncul setelah ada setoran sampah.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3">No.</th>
                  <th className="whitespace-nowrap px-5 py-3">Kode Transaksi</th>
                  <th className="whitespace-nowrap px-5 py-3">Waktu</th>
                  <th className="whitespace-nowrap px-5 py-3">Pengguna</th>
                  <th className="whitespace-nowrap px-5 py-3">Mesin RVM</th>
                  <th className="whitespace-nowrap px-5 py-3">Material</th>
                  <th className="whitespace-nowrap px-5 py-3">Berat</th>
                  <th className="whitespace-nowrap px-5 py-3">Total</th>
                  <th className="whitespace-nowrap px-5 py-3">Status</th>
                  <th className="whitespace-nowrap px-5 py-3">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {transactions.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      {(pagination.current_page - 1) * 10 + index + 1}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-emerald-700">
                      {item.transaction_code}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="px-5 py-3">
                      {item.user_name || "-"}
                    </td>

                    <td className="px-5 py-3">
                      {item.machine_name || "-"}
                    </td>

                    <td className="px-5 py-3">
                      {item.material_name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3">
                      {formatWeight(item.weight_kg)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3 font-semibold">
                      {formatRupiah(item.total_price)}
                    </td>

                    <td className="px-5 py-3">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(item.status)}`}
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedTransaction(item)}
                          className="rounded-md bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-200"
                        >
                          Detail
                        </button>

                        {item.status === "pending" && (
                          <select
                            value=""
                            disabled={updatingId === item.id}
                            onChange={(e) =>
                              handleStatusChange(item.id, e.target.value)
                            }
                            className="rounded-md border border-gray-300 px-2 py-1.5 text-xs"
                          >
                            <option value="" disabled>
                              Ubah Status
                            </option>
                            <option value="completed">Berhasil</option>
                            <option value="failed">Gagal</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
            <p className="text-sm text-gray-500">
              Halaman {pagination.current_page} dari {pagination.last_page}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sebelumnya
              </button>

              <button
                disabled={page >= pagination.last_page}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                Detail Transaksi
              </h2>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {[
                ["Kode Transaksi", selectedTransaction.transaction_code],
                ["Tanggal", formatDate(selectedTransaction.created_at)],
                ["Pengguna", selectedTransaction.user_name || "-"],
                ["Mesin RVM", selectedTransaction.machine_name || "-"],
                ["Jenis Material", selectedTransaction.material_name],
                ["Berat", formatWeight(selectedTransaction.weight_kg)],
                ["Harga per Kg", formatRupiah(selectedTransaction.price_per_kg)],
                ["Total Nilai", formatRupiah(selectedTransaction.total_price)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-3 text-sm"
                >
                  <span className="text-gray-500">{label}</span>
                  <span className="text-right font-semibold text-gray-800">
                    {value}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Status</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(selectedTransaction.status)}`}
                >
                  {getStatusLabel(selectedTransaction.status)}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTransaction(null)}
              className="mt-6 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
