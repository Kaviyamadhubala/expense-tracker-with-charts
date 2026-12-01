
import { useState } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { useCurrency } from "../context/CurrencyContext";
import "./ExpenseList.css";

function ExpenseList() {
  const {
    expenses,
    loading,
    updateExpense,
    deleteExpense
  } = useExpenses();

  const { formatAmount } = useCurrency();

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);

  const categories = [
    "Food",
    "Travel",
    "Shopping",
    "Education",
    "Healthcare",
    "Entertainment",
    "Bills",
    "Others"
  ];

  const startEdit = (expense) => {
    setEditingId(expense.id);

    setEditData({
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description || ""
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editData.amount || Number(editData.amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }

    try {
      setSaving(true);

      await updateExpense(editingId, {
        ...editData,
        amount: Number(editData.amount)
      });

      alert("Expense updated successfully!");

      setEditingId(null);
      setEditData({});
    } catch (error) {
      console.error(error);
      alert("Unable to update expense");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) return;

    try {
      await deleteExpense(id);
      alert("Expense deleted successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to delete expense");
    }
  };

  const sortedExpenses = [...expenses].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  if (loading) {
    return <p>Loading expenses...</p>;
  }

  return (
    <div className="expense-list-container">

      <h2>Recent Expenses</h2>

      {expenses.length === 0 ? (
        <p className="empty-expenses">
          No expenses added yet. Start adding your expenses!
        </p>
      ) : (
        <div className="expense-table-wrapper">

          <table className="expense-table">

            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {sortedExpenses.map((expense) => (

                <tr key={expense.id}>

                  {editingId === expense.id ? (
                    <>
                      <td>
                        <input
                          type="date"
                          value={editData.date}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              date: e.target.value
                            })
                          }
                        />
                      </td>

                      <td>
                        <select
                          value={editData.category}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              category: e.target.value
                            })
                          }
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <input
                          type="text"
                          value={editData.description}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              description: e.target.value
                            })
                          }
                        />
                      </td>

                      <td>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={editData.amount}
                          placeholder="Amount in INR"
                          aria-label="Amount in INR (base currency)"
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              amount: e.target.value
                            })
                          }
                        />
                        <small>Enter amount in INR</small>
                      </td>

                      <td>
                        <button
                          onClick={handleUpdate}
                          disabled={saving}
                          className="save-btn"
                        >
                          {saving ? "Saving..." : "Save"}
                        </button>

                        <button
                          onClick={() => setEditingId(null)}
                          className="cancel-btn"
                        >
                          Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{expense.date}</td>

                      <td>
                        <span className="category-badge">
                          {expense.category}
                        </span>
                      </td>

                      <td>
                        {expense.description || "-"}
                      </td>

                      <td className="expense-amount">
                        {formatAmount(expense.amount)}
                      </td>

                      <td>
                        <button
                          onClick={() => startEdit(expense)}
                          className="edit-btn"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </>
                  )}

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
}

export default ExpenseList;
