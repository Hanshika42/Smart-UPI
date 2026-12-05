
export const checkPaymentRisk = (
  recipient,
  amount,
  transactions,
  threshold
) => {
  const warnings = [];
  let level = 0;

  const previous = transactions.filter(
    (transaction) =>
      transaction.type === "sent" &&
      transaction.who === recipient &&
      transaction.st === "Success"
  );

  if (previous.length === 0) {
    warnings.push(
      `New recipient: You have not paid ${recipient} before.`
    );

    level = 1;
  } else {
    const average =
      previous.reduce(
        (sum, transaction) => sum + transaction.amt,
        0
      ) / previous.length;

    if (amount >= average * 10) {
      warnings.push(
        `Amount is unusually high compared with your usual payment of ₹${Math.round(average)}.`
      );

      level = 2;
    } else if (amount >= average * 4) {
      warnings.push(
        `Higher than your usual payment of ₹${Math.round(average)}.`
      );

      level = 1;
    }
  }

  if (amount >= threshold) {
    warnings.push(
      `Above your high-value limit of ₹${threshold}.`
    );

    level = 2;
  }

  const duplicate = transactions.find(
    (transaction) =>
      transaction.type === "sent" &&
      transaction.who === recipient &&
      transaction.amt === amount &&
      Date.now() - transaction.ts < 120000
  );

  return {
    level,
    risk: ["Low", "Medium", "High"][level],
    warnings,
    duplicate,
  };
};
