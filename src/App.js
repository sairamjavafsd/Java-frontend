import React, { useEffect, useState } from "react";

function App() {
  const [claims, setClaims] = useState([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:8080/claims";

  // Fetch claims
  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}?page=${page}&size=5`);
      const data = await res.json();
      setClaims(data);
    } catch (err) {
      alert("Failed to fetch claims");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClaims();
  }, [page]);

  // Create claim
  const createClaim = async () => {
    if (!name || !amount) {
      alert("Enter all fields");
      return;
    }

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          patientName: name,
          claimAmount: parseFloat(amount)
        })
      });

      if (!res.ok) {
        const text = await res.text();
        alert(text);
        return;
      }

      setName("");
      setAmount("");
      fetchClaims();
    } catch (err) {
      alert("Error creating claim");
    }
  };

  // Approve claim
  const approve = async (id) => {
    try {
      const res = await fetch(`${API}/${id}/approve`, {
        method: "PUT"
      });

      if (!res.ok) {
        const text = await res.text();
        alert(text);
        return;
      }

      fetchClaims();
    } catch (err) {
      alert("Error approving claim");
    }
  };

  // Reject claim
  const reject = async (id) => {
    try {
      const res = await fetch(`${API}/${id}/reject`, {
        method: "PUT"
      });

      if (!res.ok) {
        const text = await res.text();
        alert(text);
        return;
      }

      fetchClaims();
    } catch (err) {
      alert("Error rejecting claim");
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2>💊 Health Claims System</h2>

      {/* CREATE FORM */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Patient Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ marginLeft: "10px" }}
        />

        <button onClick={createClaim} style={{ marginLeft: "10px" }}>
          Create
        </button>
      </div>

      <hr />

      {/* LOADING */}
      {loading && <p>Loading...</p>}

      {/* CLAIM LIST */}
      {claims.map((c) => (
        <div
          key={c.id}
          style={{
            border: "1px solid #ccc",
            padding: "12px",
            margin: "10px 0",
            borderRadius: "8px"
          }}
        >
          <p><b>{c.patientName}</b></p>
          <p>Amount: ₹{c.claimAmount}</p>

          <p>
            Status:{" "}
            <b
              style={{
                color:
                  c.status === "APPROVED"
                    ? "green"
                    : c.status === "REJECTED"
                    ? "red"
                    : "orange"
              }}
            >
              {c.status}
            </b>
          </p>

          {/* ACTION BUTTONS */}
          <button
            onClick={() => approve(c.id)}
            disabled={c.status !== "NEW"}
            style={{
              backgroundColor: c.status === "NEW" ? "green" : "gray",
              color: "white",
              marginRight: "10px",
              cursor: c.status === "NEW" ? "pointer" : "not-allowed"
            }}
          >
            Approve
          </button>

          <button
            onClick={() => reject(c.id)}
            disabled={c.status !== "NEW"}
            style={{
              backgroundColor: c.status === "NEW" ? "red" : "gray",
              color: "white",
              cursor: c.status === "NEW" ? "pointer" : "not-allowed"
            }}
          >
            Reject
          </button>
        </div>
      ))}

      {/* PAGINATION */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={() => setPage(page - 1)} disabled={page === 0}>
          Prev
        </button>

        <span style={{ margin: "0 10px" }}>Page {page}</span>

        <button onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export default App;