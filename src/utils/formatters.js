const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const VALID_CURRENCIES = ['THB', 'MMK', 'USD'];

export function generateId(prefix = 'id') {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${randomPart}`;
}

export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return '0';
  }
  const rounded = Math.round(num * 100) / 100;
  const isNegative = rounded < 0;
  const absStr = Math.abs(rounded).toString();
  const [intPart, decPart] = absStr.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const joined = decPart ? `${formattedInt}.${decPart}` : formattedInt;
  return isNegative ? `-${joined}` : joined;
}

export function formatCurrency(amount, currency = 'THB') {
  return `${formatNumber(amount)} ${currency}`;
}

export function formatLoanCurrency(amount, currency = 'THB') {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    return `0 ${currency}`;
  }
  return `-${formatNumber(num)} ${currency}`;
}

export function formatDate(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function sortLoansNewestFirst(loans) {
  return [...loans].sort((a, b) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    const safeA = Number.isNaN(timeA) ? 0 : timeA;
    const safeB = Number.isNaN(timeB) ? 0 : timeB;
    return safeB - safeA;
  });
}

export function validateBackupPayload(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Backup must be a valid JSON object.' };
  }

  if (!Array.isArray(parsed.workerLists)) {
    return { valid: false, error: 'Missing or invalid "workerLists" array.' };
  }
  if (!Array.isArray(parsed.workers)) {
    return { valid: false, error: 'Missing or invalid "workers" array.' };
  }
  if (!Array.isArray(parsed.loans)) {
    return { valid: false, error: 'Missing or invalid "loans" array.' };
  }

  const listIds = new Set();
  const cleanLists = [];
  for (let i = 0; i < parsed.workerLists.length; i += 1) {
    const item = parsed.workerLists[i];
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.name !== 'string' ||
      !item.name.trim()
    ) {
      return {
        valid: false,
        error: `Invalid list entry at index ${i}. Each list requires "id" and "name".`,
      };
    }
    const cleanName = item.name.trim().slice(0, 40);
    if (listIds.has(item.id)) {
      return { valid: false, error: `Duplicate list id "${item.id}".` };
    }
    listIds.add(item.id);
    cleanLists.push({ id: item.id, name: cleanName });
  }

  const workerIds = new Set();
  const cleanWorkers = [];
  for (let i = 0; i < parsed.workers.length; i += 1) {
    const item = parsed.workers[i];
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.listId !== 'string' ||
      !listIds.has(item.listId) ||
      typeof item.name !== 'string' ||
      !item.name.trim()
    ) {
      return {
        valid: false,
        error: `Invalid worker entry at index ${i}. Check "id", "listId", and "name".`,
      };
    }
    const salary =
      item.monthlySalary === undefined || item.monthlySalary === null
        ? 0
        : Number(item.monthlySalary);
    if (!Number.isFinite(salary) || salary < 0) {
      return {
        valid: false,
        error: `Invalid monthlySalary for worker "${item.name}".`,
      };
    }
    if (workerIds.has(item.id)) {
      return { valid: false, error: `Duplicate worker id "${item.id}".` };
    }
    workerIds.add(item.id);
    cleanWorkers.push({
      id: item.id,
      listId: item.listId,
      name: item.name.trim(),
      monthlySalary: salary,
    });
  }

  const loanIds = new Set();
  const cleanLoans = [];
  for (let i = 0; i < parsed.loans.length; i += 1) {
    const item = parsed.loans[i];
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.workerId !== 'string' ||
      !workerIds.has(item.workerId)
    ) {
      return {
        valid: false,
        error: `Invalid loan entry at index ${i}. Check "id" and "workerId".`,
      };
    }
    const amount = Number(item.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return {
        valid: false,
        error: `Invalid loan amount at index ${i}.`,
      };
    }
    const parsedDate = new Date(item.date);
    if (typeof item.date !== 'string' || Number.isNaN(parsedDate.getTime())) {
      return {
        valid: false,
        error: `Invalid loan date at index ${i}.`,
      };
    }
    if (loanIds.has(item.id)) {
      return { valid: false, error: `Duplicate loan id "${item.id}".` };
    }
    loanIds.add(item.id);
    cleanLoans.push({
      id: item.id,
      workerId: item.workerId,
      amount,
      date: parsedDate.toISOString(),
      note: typeof item.note === 'string' ? item.note.trim() : '',
    });
  }

  const currency = VALID_CURRENCIES.includes(parsed.currency)
    ? parsed.currency
    : 'THB';

  const selectedListId =
    typeof parsed.selectedListId === 'string' && listIds.has(parsed.selectedListId)
      ? parsed.selectedListId
      : cleanLists[0]?.id || null;

  return {
    valid: true,
    data: {
      workerLists: cleanLists,
      selectedListId,
      workers: cleanWorkers,
      loans: sortLoansNewestFirst(cleanLoans),
      currency,
    },
  };
}
