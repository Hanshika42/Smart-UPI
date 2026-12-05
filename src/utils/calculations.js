
export const formatINR = (amount) => {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
};

export const percentage = (amount, target) => {
  if (!target) return 0;

  return Math.min(
    100,
    Math.round((amount / target) * 100)
  );
};

export const getTotalBalance = (accounts) => {
  return accounts.reduce(
    (total, account) => total + account.bal,
    0
  );
};

export const recommendAccount = (
  amount,
  accounts,
  settings
) => {
  const eligible = accounts.filter(
    (account) => account.bal >= amount
  );

  const safe = eligible.filter(
    (account) =>
      account.bal - amount >= settings.min
  );

  if (!eligible.length) {
    return {
      id: null,
      message: "No account has sufficient balance.",
    };
  }

  const preferred = safe.find(
    (account) => account.id === settings.pref
  );

  if (preferred) {
    return {
      id: preferred.id,
      message: `${preferred.name} is your preferred account and maintains your minimum balance.`,
    };
  }

  if (safe.length) {
    const account = [...safe].sort(
      (a, b) => a.bal - b.bal
    )[0];

    return {
      id: account.id,
      message: `${account.name} is recommended to maintain your minimum balance.`,
    };
  }

  const account = [...eligible].sort(
    (a, b) => b.bal - a.bal
  )[0];

  return {
    id: account.id,
    message: `${account.name} has sufficient funds but will fall below your minimum balance.`,
  };
};

export const formatDate = (timestamp) => {
  return new Date(timestamp).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};
