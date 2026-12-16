import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  VALID_CURRENCIES,
  generateId,
  sortLoansNewestFirst,
  validateBackupPayload,
} from "../utils/formatters";

const STORAGE_KEY = "@worker_list_mvp_v1";

const INITIAL_STATE = {
  workerLists: [],
  selectedListId: null,
  workers: [],
  loans: [],
  currency: "THB",
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return;
        }
        const parsed = JSON.parse(raw);
        const validation = validateBackupPayload(parsed);
        if (validation.valid && isMounted) {
          stateRef.current = validation.data;
          setState(validation.data);
        }
      } catch (error) {
        console.warn("Failed to load persisted worker list data:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  const commitState = useCallback(async (updater) => {
    const prev = stateRef.current;
    const next = typeof updater === "function" ? updater(prev) : updater;
    stateRef.current = next;
    setState(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn("Failed to persist worker list data:", error);
    }
    return next;
  }, []);

  const createList = useCallback(
    (name) => {
      const trimmed = String(name || "")
        .trim()
        .slice(0, 40);
      if (!trimmed) {
        return null;
      }
      const newList = {
        id: generateId("list"),
        name: trimmed,
      };
      commitState((prev) => ({
        ...prev,
        workerLists: [...prev.workerLists, newList],
        selectedListId: newList.id,
      }));
      return newList;
    },
    [commitState],
  );

  const selectList = useCallback(
    (listId) => {
      commitState((prev) => {
        if (!prev.workerLists.some((list) => list.id === listId)) {
          return prev;
        }
        return {
          ...prev,
          selectedListId: listId,
        };
      });
    },
    [commitState],
  );

  const renameList = useCallback(
    (listId, name) => {
      const trimmed = String(name || "")
        .trim()
        .slice(0, 40);
      if (!trimmed) {
        return false;
      }
      commitState((prev) => ({
        ...prev,
        workerLists: prev.workerLists.map((list) =>
          list.id === listId ? { ...list, name: trimmed } : list,
        ),
      }));
      return true;
    },
    [commitState],
  );

  const deleteList = useCallback(
    (listId) => {
      const current = stateRef.current;
      if (current.workerLists.length <= 1) {
        return false;
      }
      commitState((prev) => {
        if (prev.workerLists.length <= 1) {
          return prev;
        }
        const remainingLists = prev.workerLists.filter(
          (list) => list.id !== listId,
        );
        const deletedWorkerIds = new Set(
          prev.workers
            .filter((worker) => worker.listId === listId)
            .map((worker) => worker.id),
        );
        const remainingWorkers = prev.workers.filter(
          (worker) => worker.listId !== listId,
        );
        const remainingLoans = prev.loans.filter(
          (loan) => !deletedWorkerIds.has(loan.workerId),
        );
        const nextSelectedListId =
          prev.selectedListId === listId
            ? remainingLists[0]?.id || null
            : prev.selectedListId;

        return {
          ...prev,
          workerLists: remainingLists,
          selectedListId: nextSelectedListId,
          workers: remainingWorkers,
          loans: remainingLoans,
        };
      });
      return true;
    },
    [commitState],
  );

  const addWorker = useCallback(
    ({ listId, name, monthlySalary = 0 }) => {
      const trimmed = String(name || "").trim();
      const targetListId = listId || stateRef.current.selectedListId;
      if (!trimmed || !targetListId) {
        return null;
      }
      const parsedSalary = Number(monthlySalary);
      const safeSalary =
        Number.isFinite(parsedSalary) && parsedSalary >= 0 ? parsedSalary : 0;

      const newWorker = {
        id: generateId("worker"),
        listId: targetListId,
        name: trimmed,
        monthlySalary: safeSalary,
      };
      commitState((prev) => ({
        ...prev,
        workers: [...prev.workers, newWorker],
      }));
      return newWorker;
    },
    [commitState],
  );

  const updateWorker = useCallback(
    (workerId, { name, monthlySalary = 0 }) => {
      const trimmed = String(name || "").trim();
      if (!trimmed) {
        return false;
      }
      const parsedSalary = Number(monthlySalary);
      const safeSalary =
        Number.isFinite(parsedSalary) && parsedSalary >= 0 ? parsedSalary : 0;

      commitState((prev) => ({
        ...prev,
        workers: prev.workers.map((worker) =>
          worker.id === workerId
            ? { ...worker, name: trimmed, monthlySalary: safeSalary }
            : worker,
        ),
      }));
      return true;
    },
    [commitState],
  );

  const deleteWorker = useCallback(
    (workerId) => {
      commitState((prev) => ({
        ...prev,
        workers: prev.workers.filter((worker) => worker.id !== workerId),
        loans: prev.loans.filter((loan) => loan.workerId !== workerId),
      }));
    },
    [commitState],
  );

  const addLoan = useCallback(
    ({ workerId, amount, date, note = "" }) => {
      const parsedAmount = Number(amount);
      if (!workerId || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        return null;
      }
      const dateObj =
        date instanceof Date ? date : new Date(date || Date.now());
      const isoDate = Number.isNaN(dateObj.getTime())
        ? new Date().toISOString()
        : dateObj.toISOString();

      const newLoan = {
        id: generateId("loan"),
        workerId,
        amount: parsedAmount,
        date: isoDate,
        note: String(note || "").trim(),
      };
      commitState((prev) => ({
        ...prev,
        loans: sortLoansNewestFirst([newLoan, ...prev.loans]),
      }));
      return newLoan;
    },
    [commitState],
  );

  const deleteLoan = useCallback(
    (loanId) => {
      commitState((prev) => ({
        ...prev,
        loans: prev.loans.filter((loan) => loan.id !== loanId),
      }));
    },
    [commitState],
  );

  const setCurrency = useCallback(
    (nextCurrency) => {
      if (!VALID_CURRENCIES.includes(nextCurrency)) {
        return;
      }
      commitState((prev) => ({
        ...prev,
        currency: nextCurrency,
      }));
    },
    [commitState],
  );

  const getWorkerTotalLoans = useCallback(
    (workerId) => {
      return state.loans.reduce((sum, loan) => {
        if (loan.workerId === workerId) {
          return sum + Number(loan.amount || 0);
        }
        return sum;
      }, 0);
    },
    [state.loans],
  );

  const getWorkerLoans = useCallback(
    (workerId) => {
      return sortLoansNewestFirst(
        state.loans.filter((loan) => loan.workerId === workerId),
      );
    },
    [state.loans],
  );

  const exportBackupJson = useCallback(() => {
    const current = stateRef.current;
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        workerLists: current.workerLists,
        selectedListId: current.selectedListId,
        workers: current.workers,
        loans: current.loans,
        currency: current.currency,
      },
      null,
      2,
    );
  }, []);

  const importBackupJson = useCallback(
    async (jsonString) => {
      let parsed;
      try {
        parsed = JSON.parse(String(jsonString || ""));
      } catch (_err) {
        return {
          success: false,
          error: "Invalid JSON syntax. Please check your backup text.",
        };
      }

      const validation = validateBackupPayload(parsed);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      await commitState(validation.data);
      return { success: true };
    },
    [commitState],
  );

  const selectedList = useMemo(() => {
    return (
      state.workerLists.find((list) => list.id === state.selectedListId) ||
      state.workerLists[0] ||
      null
    );
  }, [state.workerLists, state.selectedListId]);

  const activeWorkers = useMemo(() => {
    if (!selectedList) {
      return [];
    }
    return state.workers.filter((worker) => worker.listId === selectedList.id);
  }, [state.workers, selectedList]);

  const activeLoans = useMemo(() => {
    const workerIdSet = new Set(activeWorkers.map((worker) => worker.id));
    return sortLoansNewestFirst(
      state.loans.filter((loan) => workerIdSet.has(loan.workerId)),
    );
  }, [state.loans, activeWorkers]);

  const value = useMemo(
    () => ({
      isLoading,
      workerLists: state.workerLists,
      selectedListId: selectedList?.id || null,
      selectedList,
      workers: state.workers,
      activeWorkers,
      loans: state.loans,
      activeLoans,
      currency: state.currency,
      createList,
      selectList,
      renameList,
      deleteList,
      addWorker,
      updateWorker,
      deleteWorker,
      addLoan,
      deleteLoan,
      getWorkerTotalLoans,
      getWorkerLoans,
      setCurrency,
      exportBackupJson,
      importBackupJson,
    }),
    [
      isLoading,
      state.workerLists,
      selectedList,
      state.workers,
      activeWorkers,
      state.loans,
      activeLoans,
      state.currency,
      createList,
      selectList,
      renameList,
      deleteList,
      addWorker,
      updateWorker,
      deleteWorker,
      addLoan,
      deleteLoan,
      getWorkerTotalLoans,
      getWorkerLoans,
      setCurrency,
      exportBackupJson,
      importBackupJson,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return ctx;
}
