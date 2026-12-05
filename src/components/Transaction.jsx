export default function Transaction({ transaction }) {
  const received = transaction.type === "recv";

  return (
    <div className="row">
      <div>
        <b>{transaction.who}</b>
        <div className="muted">
          {transaction.cat} · {transaction.method}
        </div>
      </div>

      <div style={{ textAlign: "right" }}>
        <b style={{ color: received ? "#12a36b" : "#e5484d" }}>
          {received ? "+" : "-"}₹{transaction.amt}
        </b>
        <div className="muted">{transaction.st}</div>
      </div>
    </div>
  );
}