
import React, { useState, useEffect } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";

import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase/config";
import "./Budget.css";

function Budget() {
  const { expenses } = useExpenses();
  const { user } = useAuth();

  const {
    currency,
    formatAmount,
    ratesLoading,
    ratesError
  } = useCurrency();

  const [budget, setBudget] = useState("");
  const [inputBudget, setInputBudget] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const currentMonth = new Date().toISOString().slice(0, 7);

  // Calculate monthly expenses in INR
  const monthlyExpenses = expenses
    .filter((expense) => expense.date?.startsWith(currentMonth))
    .reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0
    );

  // Load and listen to the user's monthly budget
  useEffect(() => {
    if (!user?.uid) return;

    let unsubscribe;
    let active = true;

    const budgetRef = doc(
      db,
      "users",
      user.uid,
      "budgets",
      currentMonth
    );

    const loadBudget = async () => {
      try {
        setError("");

        const snapshot = await getDoc(budgetRef);

        // Migrate an existing localStorage budget if necessary
        if (!snapshot.exists()) {
          const oldBudget = localStorage.getItem(
            `monthlyBudget_${user.uid}`
          );

          if (oldBudget && Number(oldBudget) > 0) {
            await setDoc(budgetRef, {
              amount: Number(oldBudget),
              month: currentMonth,
              updatedAt: serverTimestamp()
            });

            localStorage.removeItem(
              `monthlyBudget_${user.uid}`
            );
          }
        }

        if (!active) return;

        // Listen for real-time Firestore changes
        unsubscribe = onSnapshot(
          budgetRef,
          (snapshot) => {
            if (snapshot.exists()) {
              const amount = Number(snapshot.data().amount || 0);

              setBudget(amount);
              setInputBudget(String(amount));
            } else {
              setBudget("");
              setInputBudget("");
            }
          },
          (error) => {
            console.error("Budget listener error:", error);
            setError("Unable to load budget.");
          }
        );
      } catch (error) {
        console.error("Budget loading error:", error);

        if (active) {
          setError("Unable to load budget. Please try again.");
        }
      }
    };

    loadBudget();

    return () => {
      active = false;

      if (unsubscribe) unsubscribe();
    };
  }, [user?.uid, currentMonth]);

  // Save budget in INR to Firestore
  const saveBudget = async (e) => {
    e.preventDefault();

    const amount = Number(inputBudget);

    if (!user?.uid) {
      setError("Please login first.");
      return;
    }

    if (!amount || amount <= 0 || !Number.isFinite(amount)) {
      setError("Please enter a valid budget amount.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const budgetRef = doc(
        db,
        "users",
        user.uid,
        "budgets",
        currentMonth
      );

      await setDoc(
        budgetRef,
        {
          amount: amount,
          month: currentMonth,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );

      alert("Monthly budget saved successfully!");
    } catch (error) {
      console.error("Budget saving error:", error);
      setError("Failed to save budget. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Calculate in INR to preserve correct budget calculations
  const remaining = Number(budget || 0) - monthlyExpenses;

  const percentage = budget
    ? (monthlyExpenses / Number(budget)) * 100
    : 0;

  // Format converted amounts for display
  const displayAmount = (amount) => {
    if (currency !== "INR" && ratesLoading) {
      return "Loading rates...";
    }

    if (currency !== "INR" && ratesError) {
      return "Rate unavailable";
    }

    return formatAmount(amount);
  };

  const conversionUnavailable =
    currency !== "INR" && (ratesLoading || ratesError);

  return (
    <div className="budget-container">

      <h2>Monthly Budget Management</h2>

      <form onSubmit={saveBudget} className="budget-form">

        <label>Set Monthly Budget (₹ INR)</label>

        <input
          type="number"
          min="1"
          step="0.01"
          placeholder="Enter monthly budget in INR"
          value={inputBudget}
          onChange={(e) => setInputBudget(e.target.value)}
          required
        />

        <small className="budget-currency-help">
          Enter your budget in Indian Rupees.
          It will be converted automatically for display.
        </small>

        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Budget"}
        </button>

      </form>

      {error && <p className="danger-text">{error}</p>}

      {conversionUnavailable && (
        <p className="danger-text">
          {ratesLoading
            ? "Loading exchange rates..."
            : "Exchange rates unavailable. Please select INR or try again later."}
        </p>
      )}

      {budget !== "" && (
        <div className="budget-details">

          <div className="budget-stats">

            <div>
              <span>Monthly Budget</span>
              <h3>{displayAmount(Number(budget))}</h3>
            </div>

            <div>
              <span>Spent</span>
              <h3>{displayAmount(monthlyExpenses)}</h3>
            </div>

            <div>
              <span>Remaining</span>
              <h3 className={remaining < 0 ? "over-budget" : ""}>
                {displayAmount(remaining)}
              </h3>
            </div>

          </div>

          <div className="progress-background">

            <div
              className={`progress-fill ${
                percentage >= 100
                  ? "danger"
                  : percentage >= 80
                  ? "warning"
                  : ""
              }`}
              style={{
                width: `${Math.min(Math.max(percentage, 0), 100)}%`
              }}
            />

          </div>

          <p className="budget-percentage">
            {percentage.toFixed(1)}% of your budget used
          </p>

          {percentage >= 100 ? (
            <p className="budget-alert danger-text">
              You have exceeded your monthly budget!
            </p>
          ) : percentage >= 80 ? (
            <p className="budget-alert warning-text">
              Warning! You have used 80% or more of your budget.
            </p>
          ) : (
            <p className="budget-success">
              You are within your monthly budget. Keep it up!
            </p>
          )}

        </div>
      )}

    </div>
  );
}

export default Budget;
