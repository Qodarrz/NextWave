/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type User = {
  id: number;
  nama_lengkap: string;
  email: string;
  no_handphone?: string | null;
  role?: string | null;
  alamat?: string | null;
  pendidikan_terakhir?: string | null;
  status_akun?: string | null;
  otp_expires?: string | null;
  last_activity?: string | null;
  google_id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  // password & hashes intentionally omitted from edit form
};

export default function RecentRegisters() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/dashboard/users`);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        setUsers(data);
      } catch (err: any) {
        console.error("Error fetching users:", err);
        setFetchError(String(err.message ?? err));
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // --- Edit handlers ---
  const openEdit = (user: User) => {
    // clone so editing in modal doesn't mutate list until saved
    setEditingUser({ ...user });
    setEditError(null);
    setIsEditOpen(true);
  };

  const closeEdit = () => {
    setIsEditOpen(false);
    setEditingUser(null);
    setEditError(null);
  };

  const handleEditChange = (field: keyof User, value: string) => {
    setEditingUser((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const submitEdit = async () => {
    if (!editingUser) return;
    setEditLoading(true);
    setEditError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/dashboard/users/${editingUser.id}`,
        {
          method: "PUT", // assuming PUT for full update; change to PATCH if appropriate
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // send only editable fields to server
            nama_lengkap: editingUser.nama_lengkap,
            email: editingUser.email,
            no_handphone: editingUser.no_handphone,
            role: editingUser.role,
            alamat: editingUser.alamat,
            pendidikan_terakhir: editingUser.pendidikan_terakhir,
            status_akun: editingUser.status_akun,
          }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} - ${text}`);
      }

      const updated = await res.json();

      // update UI list
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
      );

      closeEdit();
    } catch (err: any) {
      console.error("Edit failed:", err);
      setEditError(String(err.message ?? err));
    } finally {
      setEditLoading(false);
    }
  };

  // --- Delete handlers ---
  const openDelete = (user: User) => {
    setDeletingUser(user);
    setDeleteError(null);
    setIsDeleteOpen(true);
  };

  const closeDelete = () => {
    setIsDeleteOpen(false);
    setDeletingUser(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/dashboard/users/${deletingUser.id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} - ${text}`);
      }

      // remove from UI
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      closeDelete();
    } catch (err: any) {
      console.error("Delete failed:", err);
      setDeleteError(String(err.message ?? err));
    } finally {
      setDeleteLoading(false);
    }
  };

  // small helper to format date or show '-'
  const formatDate = (d?: string | null) =>
    d ? new Date(d).toLocaleString() : "-";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-6 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Data Users
        </h3>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              // optional: could open a 'create user' modal here
              // For now just refetch
              setLoading(true);
              setFetchError(null);
              fetch(`${import.meta.env.VITE_API_URL}/dashboard/users`)
                .then((r) => r.json())
                .then((data) => setUsers(data))
                .catch((e) => setFetchError(String(e)))
                .finally(() => setLoading(false));
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            Refresh
          </button>
          <button
            onClick={() => {
              // optional: view all behavior - maybe navigate to full page
              // left as noop
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            Lihat Semua
          </button>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading...</div>
        ) : fetchError ? (
          <div className="p-6 text-center text-red-600">
            Error: {fetchError}
          </div>
        ) : (
          <Table>
            <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
              <TableRow>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Nama
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Email
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  No. HP
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Role
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Status
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Last Activity
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="py-3">
                    <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                      {user.nama_lengkap}
                    </p>
                    <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                      {user.alamat ?? "-"}
                    </p>
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {user.email}
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {user.no_handphone ?? "-"}
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {user.role ?? "-"}
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {user.status_akun ?? "-"}
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {formatDate(user.last_activity ?? user.createdAt)}
                  </TableCell>

                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(user)}
                        className="rounded-md px-3 py-1.5 border border-blue-300 bg-blue-50 text-blue-700 text-sm hover:bg-blue-100"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => openDelete(user)}
                        className="rounded-md px-3 py-1.5 border border-red-300 bg-red-50 text-red-700 text-sm hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* -------- Edit Modal -------- */}
      {isEditOpen && editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          aria-modal="true"
          role="dialog"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => {
              if (!editLoading) closeEdit();
            }}
          />
          <div className="relative max-w-2xl w-full rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <h3 className="text-lg font-semibold mb-4">Edit User</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Nama Lengkap
                </label>
                <input
                  value={editingUser.nama_lengkap ?? ""}
                  onChange={(e) =>
                    handleEditChange("nama_lengkap", e.target.value)
                  }
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Email
                </label>
                <input
                  value={editingUser.email ?? ""}
                  onChange={(e) => handleEditChange("email", e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  No. Handphone
                </label>
                <input
                  value={editingUser.no_handphone ?? ""}
                  onChange={(e) =>
                    handleEditChange("no_handphone", e.target.value)
                  }
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Role
                </label>
                <input
                  value={editingUser.role ?? ""}
                  onChange={(e) => handleEditChange("role", e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Alamat
                </label>
                <input
                  value={editingUser.alamat ?? ""}
                  onChange={(e) => handleEditChange("alamat", e.target.value)}
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Pendidikan Terakhir
                </label>
                <input
                  value={editingUser.pendidikan_terakhir ?? ""}
                  onChange={(e) =>
                    handleEditChange("pendidikan_terakhir", e.target.value)
                  }
                  className="mt-1 w-full rounded-md border px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-300">
                  Status Akun
                </label>
                <select
                  value={editingUser.status_akun ?? ""}
                  onChange={(e) =>
                    handleEditChange("status_akun", e.target.value)
                  }
                  className="mt-1 w-full rounded-md border px-3 py-2"
                >
                  <option value="">Pilih status</option>
                  <option value="aktif">aktif</option>
                  <option value="nonaktif">nonaktif</option>
                </select>
              </div>
            </div>

            {editError && (
              <p className="mt-3 text-sm text-red-600">Error: {editError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeEdit}
                disabled={editLoading}
                className="rounded-md px-4 py-2 border bg-white text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitEdit}
                disabled={editLoading}
                className="rounded-md px-4 py-2 border bg-blue-600 text-white disabled:opacity-60"
              >
                {editLoading ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------- Delete Confirmation Modal -------- */}
      {isDeleteOpen && deletingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          aria-modal="true"
          role="dialog"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => {
              if (!deleteLoading) closeDelete();
            }}
          />
          <div className="relative max-w-md w-full rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <h3 className="text-lg font-semibold mb-2">Confirm Delete</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Apakah Anda yakin ingin menghapus user{" "}
              <span className="font-medium">{deletingUser.nama_lengkap}</span>?
              Tindakan ini tidak dapat dibatalkan.
            </p>

            {deleteError && (
              <p className="mt-3 text-sm text-red-600">Error: {deleteError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeDelete}
                disabled={deleteLoading}
                className="rounded-md px-4 py-2 border bg-white text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="rounded-md px-4 py-2 border bg-red-600 text-white disabled:opacity-60"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
