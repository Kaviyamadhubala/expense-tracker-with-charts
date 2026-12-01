
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";

const ExpenseContext = createContext();

export function ExpenseProvider({ children }) {
  const { user } = useAuth();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const expenseRef = collection(
      db,
      "users",
      user.uid,
      "expenses"
    );

    const unsubscribe = onSnapshot(
      expenseRef,
      (snapshot) => {
        const expenseData = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data()
        }));

        setExpenses(expenseData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching expenses:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // ADD EXPENSE
  const addExpense = async (expense) => {
    if (!user) throw new Error("Please login first");

    const expenseRef = collection(
      db,
      "users",
      user.uid,
      "expenses"
    );

    await addDoc(expenseRef, {
      ...expense,
      amount: Number(expense.amount),
      createdAt: serverTimestamp()
    });
  };

  // UPDATE EXPENSE
  const updateExpense = async (id, updatedExpense) => {
    if (!user) throw new Error("Please login first");

    const expenseRef = doc(
      db,
      "users",
      user.uid,
      "expenses",
      id
    );

    await updateDoc(expenseRef, {
      ...updatedExpense,
      amount: Number(updatedExpense.amount)
    });
  };

  // DELETE EXPENSE
  const deleteExpense = async (id) => {
    if (!user) throw new Error("Please login first");

    const expenseRef = doc(
      db,
      "users",
      user.uid,
      "expenses",
      id
    );

    await deleteDoc(expenseRef);
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        loading,
        addExpense,
        updateExpense,
        deleteExpense
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  return useContext(ExpenseContext);
}
