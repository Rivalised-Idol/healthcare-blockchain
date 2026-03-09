import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "../../components/Layout";

export default function PatientDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [recordType, setRecordType] = useState("");
  const [file, setFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(true);

  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/current_user");
        const data = await res.json();

        if (!res.ok) {
          router.push("/auth/login");
          return;
        }

        if (data.user.role !== "PATIENT") {
          router.push("/auth/login");
          return;
        }

        setUser(data.user);
      } catch (error) {
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
    fetchRecords();
    fetchRequests();
  }, [router]);

  async function fetchRecords() {
    try {
      const res = await fetch("/api/records/list");
      const data = await res.json();

      if (res.ok) {
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error("FETCH RECORDS ERROR:", error);
    } finally {
      setRecordsLoading(false);
    }
  }

  async function fetchRequests() {
    try {
      const res = await fetch("/api/requests/list");
      const data = await res.json();

      if (res.ok) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error("FETCH PATIENT REQUESTS ERROR:", error);
    } finally {
      setRequestsLoading(false);
    }
  }

  async function handleRequestAction(requestId, action) {
    try {
      const res = await fetch("/api/requests/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
          action,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to update request");
        return;
      }

      fetchRequests();
    } catch (error) {
      alert("Something went wrong");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/auth/login");
  }

  async function handleUpload(e) {
    e.preventDefault();
    setUploadMessage("");

    if (!recordType || !file) {
      setUploadMessage("Please provide record type and file");
      return;
    }

    const formData = new FormData();
    formData.append("recordType", recordType);
    formData.append("file", file);

    try {
      setUploading(true);

      const res = await fetch("/api/records/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setUploadMessage(data.message || "Upload failed");
        setUploading(false);
        return;
      }

      setUploadMessage("Record uploaded successfully");
      setRecordType("");
      setFile(null);

      const fileInput = document.getElementById("record-file");
      if (fileInput) fileInput.value = "";

      fetchRecords();
    } catch (error) {
      setUploadMessage("Something went wrong during upload");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteRecord(recordId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?",
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/records/delete?id=${recordId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to delete record");
        return;
      }

      fetchRecords();
      fetchRequests();
    } catch (error) {
      alert("Something went wrong");
    }
  }

  if (loading) {
    return (
      <Layout title="Patient Dashboard">
        <div>Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout title="Patient Dashboard">
      <div className="space-y-6">
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
          <p className="mt-2 text-gray-600">Role: {user?.role}</p>
          <p className="text-gray-600">Email: {user?.email}</p>

          <button
            onClick={handleLogout}
            className="mt-4 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold">Upload Medical Record</h3>

          <form onSubmit={handleUpload} className="space-y-4">
            <input
              type="text"
              placeholder="Record Type (e.g. X-Ray, MRI, Blood Test)"
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="w-full rounded border p-3"
            />

            <input
              id="record-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full rounded border p-3"
            />

            <button
              type="submit"
              disabled={uploading}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              {uploading ? "Uploading..." : "Upload Record"}
            </button>
          </form>

          {uploadMessage && (
            <p className="mt-4 text-sm text-blue-700">{uploadMessage}</p>
          )}
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold">My Records</h3>

          {recordsLoading ? (
            <p className="text-gray-600">Loading records...</p>
          ) : records.length === 0 ? (
            <p className="text-gray-600">No records uploaded yet.</p>
          ) : (
            <div className="space-y-4">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded border border-gray-200 p-4"
                >
                  <p>
                    <strong>Record Type:</strong> {record.recordType}
                  </p>
                  <p>
                    <strong>File Name:</strong> {record.fileName}
                  </p>
                  <p>
                    <strong>MIME Type:</strong> {record.mimeType}
                  </p>
                  <p>
                    <strong>Hash:</strong> {record.recordHash}
                  </p>
                  <p>
                    <strong>Uploaded At:</strong>{" "}
                    {new Date(record.uploadedAt).toLocaleString()}
                  </p>

                  <a
                    href={`/api/records/fetch?id=${record.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                  >
                    View File
                  </a>

                  <button
                    onClick={() => handleDeleteRecord(record.id)}
                    className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold">Doctor Access Requests</h3>

          {requestsLoading ? (
            <p className="text-gray-600">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-gray-600">No doctor requests yet.</p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded border border-gray-200 p-4"
                >
                  <p>
                    <strong>Doctor:</strong> {request.doctor?.name}
                  </p>
                  <p>
                    <strong>Doctor Email:</strong> {request.doctor?.email}
                  </p>
                  <p>
                    <strong>Record Type:</strong> {request.record?.recordType}
                  </p>
                  <p>
                    <strong>File Name:</strong> {request.record?.fileName}
                  </p>
                  <p>
                    <strong>Status:</strong> {request.status}
                  </p>
                  <p>
                    <strong>Requested At:</strong>{" "}
                    {new Date(request.requestedAt).toLocaleString()}
                  </p>

                  {request.status === "PENDING" && (
                    <div className="mt-3 flex gap-3">
                      <button
                        onClick={() =>
                          handleRequestAction(request.id, "APPROVED")
                        }
                        className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handleRequestAction(request.id, "REJECTED")
                        }
                        className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="text-xl font-semibold">Audit Log</h3>
          <p className="mt-2 text-gray-600">
            Blockchain audit history will appear here later.
          </p>
        </div>
      </div>
    </Layout>
  );
}
