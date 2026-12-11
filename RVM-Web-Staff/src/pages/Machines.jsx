import { useEffect, useState } from 'react';
import client from '../api/client.js';

const initialForm = {
  name: '',
  location: '',
  description: '',
  status: 'active',
};

function StatusBadge({ status }) {
  const active = status === 'active';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? 'bg-emerald-100 text-emerald-700'
          : 'bg-slate-100 text-slate-500'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? 'bg-emerald-500' : 'bg-slate-400'
        }`}
      />
      {active ? 'Aktif' : 'Nonaktif'}
    </span>
  );
}

function MachineIcon() {
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 6h8M8 10h8M9 15h6M10 18h4"
      />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14 14h3v3h-3zm5 0h2m-2 3v2m-3 2h3m2-3h1"
      />
    </svg>
  );
}

export default function Machines() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const [qrMachine, setQrMachine] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState('');

  // Mengambil daftar mesin dari Laravel
  const loadMachines = async () => {
    try {
      setError('');
      const response = await client.get('/machines');

      setMachines(response.data.data ?? []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Gagal mengambil data mesin. Periksa koneksi ke server.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMachines();
  }, []);

  // Membersihkan URL QR ketika gambar diganti atau halaman ditutup
  useEffect(() => {
    return () => {
      if (qrUrl) {
        URL.revokeObjectURL(qrUrl);
      }
    };
  }, [qrUrl]);

  // Membuka form tambah mesin
  const openCreateForm = () => {
    setEditingMachine(null);
    setForm(initialForm);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Membuka form edit mesin
  const openEditForm = (machine) => {
    setEditingMachine(machine);

    setForm({
      name: machine.name || '',
      location: machine.location || '',
      description: machine.description || '',
      status: machine.status || 'active',
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Mengubah nilai input form
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  // Menyimpan mesin baru atau perubahan mesin
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      if (editingMachine) {
        await client.put(
          `/machines/${editingMachine.id}`,
          form
        );

        setSuccess('Data mesin berhasil diperbarui.');
      } else {
        await client.post('/machines', form);

        setSuccess('Mesin RVM berhasil ditambahkan.');
      }

      setShowForm(false);
      setEditingMachine(null);
      setForm(initialForm);

      await loadMachines();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        setError(firstError?.[0] || 'Periksa kembali data yang dimasukkan.');
      } else {
        setError(
          err.response?.data?.message ||
            'Gagal menyimpan data mesin.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Menghapus mesin
  const handleDelete = async (machine) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus mesin "${machine.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await client.delete(`/machines/${machine.id}`);

      setSuccess('Mesin berhasil dihapus.');
      await loadMachines();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Gagal menghapus mesin.'
      );
    }
  };

  // Mengambil QR Code dari endpoint Laravel yang membutuhkan autentikasi
  const handleShowQr = async (machine) => {
    setQrMachine(machine);
    setQrUrl('');
    setQrError('');
    setQrLoading(true);

    try {
      const response = await client.get(
        `/machines/${machine.id}/qr`,
        {
          responseType: 'blob',
        }
      );

      const imageUrl = URL.createObjectURL(response.data);
      setQrUrl(imageUrl);
    } catch (err) {
      setQrError(
        err.response?.data?.message ||
          'Gagal mengambil QR Code mesin.'
      );
    } finally {
      setQrLoading(false);
    }
  };

  const closeQr = () => {
    setQrMachine(null);
    setQrUrl('');
    setQrError('');
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingMachine(null);
    setForm(initialForm);
  };

  const activeCount = machines.filter(
    (machine) => machine.status === 'active'
  ).length;

  const inactiveCount = machines.length - activeCount;

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">
            Manajemen Mesin RVM
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Kelola mesin, lokasi, status, dan QR Code mesin RVM.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-700"
        >
          <span className="text-lg">+</span>
          Tambah Mesin
        </button>
      </div>

      {/* Notification */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <span>{success}</span>
          <button
            onClick={() => setSuccess('')}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={() => setError('')}
            className="font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Mesin
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-800">
                {machines.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <MachineIcon />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Mesin Aktif
              </p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                {activeCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <span className="text-2xl">✓</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Mesin Nonaktif
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-600">
                {inactiveCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <MachineIcon />
            </div>
          </div>
        </div>
      </div>

      {/* Machine Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-800">
              Daftar Mesin RVM
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Data mesin yang terdaftar di sistem.
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              loadMachines();
            }}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            ↻ Refresh Data
          </button>
        </div>

        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Memuat data mesin...
          </div>
        ) : machines.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <MachineIcon />
            </div>

            <h4 className="mt-4 font-bold text-slate-700">
              Belum Ada Mesin
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Tambahkan mesin RVM pertama untuk mulai mengelola sistem.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              + Tambah Mesin
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-bold">Mesin</th>
                  <th className="px-5 py-4 font-bold">Kode Mesin</th>
                  <th className="px-5 py-4 font-bold">Lokasi</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 text-right font-bold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {machines.map((machine) => (
                  <tr
                    key={machine.id}
                    className="transition hover:bg-emerald-50/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                          <MachineIcon />
                        </div>

                        <div>
                          <p className="font-bold text-slate-800">
                            {machine.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID: {machine.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700">
                        {machine.machine_code}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {machine.location || '-'}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={machine.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleShowQr(machine)}
                          title="Lihat QR Code"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          <QrIcon />
                          QR
                        </button>

                        <button
                          onClick={() => openEditForm(machine)}
                          className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-600 transition hover:bg-blue-50"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(machine)}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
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

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  {editingMachine ? 'Edit Mesin RVM' : 'Tambah Mesin RVM'}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Lengkapi informasi mesin di bawah ini.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Nama Mesin <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: RVM Bandung 01"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Lokasi Mesin
                </label>

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Contoh: Area Kampus"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Deskripsi
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Deskripsi atau keterangan mesin..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Status Mesin
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingMachine
                      ? 'Simpan Perubahan'
                      : 'Tambah Mesin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrMachine && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-8 w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                QR Code Mesin
              </h3>

              <button
                onClick={closeQr}
                className="rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-700">
              {qrMachine.name}
            </p>

            <p className="mt-1 font-mono text-xs text-slate-400">
              {qrMachine.machine_code}
            </p>

            <div className="mx-auto mt-6 flex min-h-64 w-full max-w-64 items-center justify-center rounded-2xl border border-slate-100 bg-white p-4">
              {qrLoading ? (
                <p className="text-sm text-slate-500">
                  Memuat QR Code...
                </p>
              ) : qrError ? (
                <p className="text-sm text-red-600">
                  {qrError}
                </p>
              ) : qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code ${qrMachine.name}`}
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>

            <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-left">
              <p className="text-xs font-semibold text-emerald-800">
                Identitas QR Code
              </p>

              <p className="mt-1 break-all font-mono text-xs text-emerald-700">
                {qrMachine.qr_code}
              </p>
            </div>

            {qrUrl && (
              <a
                href={qrUrl}
                download={`QR-${qrMachine.machine_code}.svg`}
                className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Unduh QR Code
              </a>
            )}

            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              QR Code ini merupakan identitas unik mesin RVM dan dapat
              digunakan pada aplikasi Flutter untuk proses pemindaian.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
