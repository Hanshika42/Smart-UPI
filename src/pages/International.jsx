
import { useState } from "react";
import Card from "../components/Card";
import { loadData, saveData } from "../utils/storage";
import { formatINR } from "../utils/calculations";

const countries = {
  US: { currency: "USD", rate: 0.0119 },
  UK: { currency: "GBP", rate: 0.0093 },
  UAE: { currency: "AED", rate: 0.0437 },
  Singapore: { currency: "SGD", rate: 0.0153 },
  Germany: { currency: "EUR", rate: 0.011 },
};

const providers = [
  { name: "QuickSend", fixed: 40, fee: 0.008, spread: 0.008, time: "Minutes" },
  { name: "GlobeBank", fixed: 250, fee: 0, spread: 0.003, time: "1–2 days" },
  { name: "BazaarRemit", fixed: 0, fee: 0.005, spread: 0.015, time: "3–4 hours" },
];

export default function International() {
  const [data, setData] = useState(loadData);
  const [country, setCountry] = useState("US");
  const [amount, setAmount] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [account, setAccount] = useState(data.settings.pref);

  const compare = () => {
    const value = Number(amount);

    if (value <= 0) {
      alert("Enter a valid amount.");
      return;
    }

    const selectedCountry = countries[country];

    const options = providers.map((p) => {
      const fee = p.fixed + p.fee * value;
      const received =
        (value - fee) *
        selectedCountry.rate *
        (1 - p.spread);

      return {
        ...p,
        fee,
        received,
        cost: value - received / selectedCountry.rate,
      };
    });

    setResults(options);
    setSelected(null);
  };

  const confirmTransfer = () => {
    if (selected === null) return;

    const provider = results[selected];
    const value = Number(amount);

    const bank = data.accounts.find(
      (a) => a.id === account
    );

    if (!bank || bank.bal < value) {
      alert("Insufficient balance.");
      return;
    }

    const updated = {
      ...data,
      accounts: data.accounts.map((a) =>
        a.id === account
          ? { ...a, bal: a.bal - value }
          : a
      ),
      transactions: [
        {
          id: Date.now(),
          type: "intl",
          who: `${country} via ${provider.name}`,
          amt: value,
          ts: Date.now(),
          cat: "International",
          st: "Success",
          method: bank.name,
          risk: "Low",
        },
        ...data.transactions,
      ],
    };

    setData(updated);
    saveData(updated);

    setResults([]);
    setSelected(null);
    setAmount("");

    alert("International transfer simulated successfully.");
  };

  return (
    <div>
      <h1>🌍 International Transfers</h1>

      <Card title="Compare Transfer Options">
        <label>Destination Country</label>

        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          {Object.keys(countries).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <label>Amount in INR</label>

        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
        />

        <button onClick={compare}>
          Compare Options
        </button>

        <p className="muted">
          Sample exchange rates and fees are used.
          These are not live market rates.
        </p>
      </Card>

      <div className="page-grid">
        {results.map((r, index) => (
          <Card key={r.name}>
            <h3>{r.name}</h3>

            {r.cost === Math.min(...results.map(x => x.cost)) && (
              <span className="risk Low">
                Lowest Estimated Cost
              </span>
            )}

            <div className="row">
              <span>Transfer Fee</span>
              <b>{formatINR(r.fee)}</b>
            </div>

            <div className="row">
              <span>Recipient Gets</span>
              <b>
                {r.received.toFixed(2)}{" "}
                {countries[country].currency}
              </b>
            </div>

            <div className="row">
              <span>Total Cost</span>
              <b>{formatINR(r.cost)}</b>
            </div>

            <p className="muted">
              Estimated time: {r.time}
            </p>

            <button
              onClick={() => setSelected(index)}
            >
              Select Provider
            </button>
          </Card>
        ))}
      </div>

      {selected !== null && (
        <Card title="Confirm Transfer">
          <p>
            Provider: <b>{results[selected].name}</b>
          </p>

          <p>
            Sending: <b>{formatINR(Number(amount))}</b>
          </p>

          <p>
            Recipient gets:{" "}
            <b>
              {results[selected].received.toFixed(2)}{" "}
              {countries[country].currency}
            </b>
          </p>

          <label>Pay From</label>

          <select
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          >
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({formatINR(a.bal)})
              </option>
            ))}
          </select>

          <button onClick={confirmTransfer}>
            Confirm Simulated Transfer
          </button>
        </Card>
      )}
    </div>
  );
}
