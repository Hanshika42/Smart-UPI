
import { useState } from "react";
import Card from "../components/Card";
import { loadData, saveData, resetData } from "../utils/storage";
import { formatINR } from "../utils/calculations";

export default function Settings() {
  const [data, setData] = useState(loadData);

  const [threshold, setThreshold] = useState(
    data.settings.thr
  );

  const [minimum, setMinimum] = useState(
    data.settings.min
  );

  const [preferred, setPreferred] = useState(
    data.settings.pref
  );

  const [bankName, setBankName] = useState("");
  const [balance, setBalance] = useState("");

  const saveSettings = () => {
    const updated = {
      ...data,
      settings: {
        thr: Number(threshold),
        min: Number(minimum),
        pref: preferred,
      },
    };

    setData(updated);
    saveData(updated);

    alert("Settings saved!");
  };

  const addAccount = () => {
    if (!bankName.trim() || Number(balance) < 0) {
      alert("Enter valid account details.");
      return;
    }

    const updated = {
      ...data,
      accounts: [
        ...data.accounts,
        {
          id: Date.now().toString(),
          name: bankName,
          bal: Number(balance),
        },
      ],
    };

    setData(updated);
    saveData(updated);

    setBankName("");
    setBalance("");

    alert("Account added!");
  };

  const handleReset = () => {
    if (!window.confirm("Reset all demo data?")) {
      return;
    }

    resetData();
    window.location.reload();
  };

  return (
    <div>
      <h1>⚙️ Settings</h1>

      <div className="page-grid">

        <Card title="Payment Preferences">
          <label>High-Value Alert Limit (₹)</label>

          <input
            type="number"
            min="1"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />

          <label>Minimum Balance to Maintain (₹)</label>

          <input
            type="number"
            min="0"
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
          />

          <label>Preferred Bank Account</label>

          <select
            value={preferred}
            onChange={(e) => setPreferred(e.target.value)}
          >
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({formatINR(a.bal)})
              </option>
            ))}
          </select>

          <button onClick={saveSettings}>
            Save Settings
          </button>
        </Card>

        <Card title="Add Simulated Bank Account">
          <label>Bank Name</label>

          <input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="Enter bank name"
          />

          <label>Starting Balance (₹)</label>

          <input
            type="number"
            min="0"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            placeholder="Enter balance"
          />

          <button onClick={addAccount}>
            Add Account
          </button>
        </Card>

      </div>

      <Card title="Linked Accounts">
        {data.accounts.map((a) => (
          <div className="row" key={a.id}>
            <b>{a.name}</b>
            <span>{formatINR(a.bal)}</span>
          </div>
        ))}
      </Card>

      <Card title="Demo Data">
        <p className="muted">
          Reset all accounts, transactions, groups,
          savings goals, and settings to their initial
          demonstration values.
        </p>

        <button
          className="danger"
          onClick={handleReset}
        >
          Reset Demo Data
        </button>
      </Card>
    </div>
  );
}
