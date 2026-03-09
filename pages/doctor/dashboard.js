import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "../../components/Layout";

export default function DoctorDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [requestMessage, setRequestMessage] = useState("");
  const [submittingRequestId, setSubmittingRequestId] = useState(null);

  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);

  const [availableRecords, setAvailableRecords] = useState([]);
  const [availableRecordsLoading, setAvailableRecordsLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/current_user");
        const data = await res.json();

        if (!res.ok) {
          router.push("/auth/login");
          return;
        }

        if (data.user.role !== "DOCTOR") {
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
    fetchRequests();
    fetchAvailableRecords();
  }, [router]);

  async function fetchRequests() {
    try {
      const res = await fetch("/api/requests/list");
      const data = await res.json();

      if (res.ok) {
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error("FETCH DOCTOR REQUESTS ERROR:", error);
    } finally {
      setRequestsLoading(false);
    }
  }

  async function fetchAvailableRecords() {
    try {
      const res = await fetch("/api/records/all");
      const data = await res.json();

      if (res.ok) {
        setAvailableRecords(data.records || []);
      }
    } catch (error) {
      console.error("FETCH AVAILABLE RECORDS ERROR:", error);
    } finally {
      setAvailableRecordsLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/auth/login");
  }

  async function handleCreateRequest(patientId, recordId) {
    setRequestMessage("");

    try {
      setSubmittingRequestId(recordId);

      const res = await fetch("/api/requests/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientId,
          recordId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setRequestMessage(data.message || "Failed to create request");
        setSubmittingRequestId(null);
        return;
      }

      setRequestMessage("Access request created successfully");
      fetchRequests();
    } catch (error) {
      setRequestMessage("Something went wrong");
    } finally {
      setSubmittingRequestId(null);
    }
  }

  if (loading) {
    return (
      <Layout title="Doctor Dashboard">
        <div>Loading...</div>
      </Layout>
    );
  }

  const approvedRequests = requests.filter(
    (request) => request.status === "APPROVED",
  );

  return (
    <Layout title="Doctor Dashboard">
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
          <h3 className="mb-4 text-xl font-semibold">
            Available Patient Records
          </h3>

          {availableRecordsLoading ? (
            <p className="text-gray-600">Loading available records...</p>
          ) : availableRecords.length === 0 ? (
            <p className="text-gray-600">No patient records available yet.</p>
          ) : (
            <div className="space-y-4">
              {availableRecords.map((record) => (
                <div
                  key={record.id}
                  className="rounded border border-gray-200 p-4"
                >
                  <p>
                    <strong>Patient Name:</strong> {record.patient?.name}
                  </p>
                  <p>
                    <strong>Patient Code:</strong>{" "}
                    {record.patient?.patientCode || "N/A"}
                  </p>
                  <p>
                    <strong>Patient Email:</strong> {record.patient?.email}
                  </p>
                  <p>
                    <strong>Record Code:</strong> {record.recordCode || "N/A"}
                  </p>
                  <p>
                    <strong>Record Type:</strong> {record.recordType}
                  </p>
                  <p>
                    <strong>File Name:</strong> {record.fileName}
                  </p>
                  <p>
                    <strong>Uploaded At:</strong>{" "}
                    {new Date(record.uploadedAt).toLocaleString()}
                  </p>

                  <button
                    onClick={() =>
                      handleCreateRequest(record.patient.id, record.id)
                    }
                    disabled={submittingRequestId === record.id}
                    className="mt-3 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submittingRequestId === record.id
                      ? "Submitting..."
                      : "Request Access"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {requestMessage && (
            <p className="mt-4 text-sm text-blue-700">{requestMessage}</p>
          )}
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold">Access Request Status</h3>

          {requestsLoading ? (
            <p className="text-gray-600">Loading requests...</p>
          ) : requests.length === 0 ? (
            <p className="text-gray-600">No requests submitted yet.</p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded border border-gray-200 p-4"
                >
                  <p>
                    <strong>Patient:</strong> {request.patient?.name}
                  </p>
                  <p>
                    <strong>Patient Code:</strong>{" "}
                    {request.patient?.patientCode || "N/A"}
                  </p>
                  <p>
                    <strong>Patient Email:</strong> {request.patient?.email}
                  </p>
                  <p>
                    <strong>Record Type:</strong> {request.record?.recordType}
                  </p>
                  <p>
                    <strong>Record Code:</strong>{" "}
                    {request.record?.recordCode || "N/A"}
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
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-semibold">Accessible Records</h3>

          {requestsLoading ? (
            <p className="text-gray-600">Loading accessible records...</p>
          ) : approvedRequests.length === 0 ? (
            <p className="text-gray-600">No approved records available yet.</p>
          ) : (
            <div className="space-y-4">
              {approvedRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded border border-gray-200 p-4"
                >
                  <p>
                    <strong>Patient:</strong> {request.patient?.name}
                  </p>
                  <p>
                    <strong>Patient Code:</strong>{" "}
                    {request.patient?.patientCode || "N/A"}
                  </p>
                  <p>
                    <strong>Patient Email:</strong> {request.patient?.email}
                  </p>
                  <p>
                    <strong>Record Type:</strong> {request.record?.recordType}
                  </p>
                  <p>
                    <strong>Record Code:</strong>{" "}
                    {request.record?.recordCode || "N/A"}
                  </p>
                  <p>
                    <strong>File Name:</strong> {request.record?.fileName}
                  </p>

                  <a
                    href={`/api/records/fetch?id=${request.record.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                  >
                    View Approved File
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
