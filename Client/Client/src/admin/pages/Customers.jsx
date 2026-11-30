
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { formatDate, money } from "../utils";

export default function Customers() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCustomers() {
      try {
        const { customers } = await api.get("/admin/customers");
        if (active) setRows(customers);
      } catch (loadError) {
        if (active) setError(loadError.message);
      }
      if (active) setLoading(false);
    }

    loadCustomers();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1 className="adm-title">Customers</h1>

      {error && <p className="adm-error">{error}</p>}

      {loading ? (
        <p className="adm-muted">Loading…</p>
      ) : (
        <div className="adm-card adm-scroll">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Spent</th>
                <th>Joined</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><b>{c.full_name || "Customer"}</b></td>
                  <td>{c.phone || "—"}</td>
                  <td>{c.count}</td>
                  <td>{money(c.spent)}</td>
                  <td>{formatDate(c.created_at)}</td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan="5" className="adm-muted">
                    No customers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
