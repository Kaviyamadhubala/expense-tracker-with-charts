
import { useState } from "react";
import { useExpenses } from "../context/ExpenseContext";
import "./ExpenseForm.css";

function ExpenseForm() {
  const { addExpense } = useExpenses();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!amount || Number(amount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (!date) {
      alert("Please select a date");
      return;
    }

    try {
      setSaving(true);

      await addExpense({
        amount: Number(amount),
        category,
        date,
        description
      });

      alert("Expense added successfully!");

      setAmount("");
      setCategory("Food");
      setDate(new Date().toLocaleDateString("en-CA"));
      setDescription("");

    } catch (error) {
      console.error(error);
      alert("Failed to add expense");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="expense-form-container">

      <h2>Add New Expense</h2>

      <form onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Amount (₹ INR)</label>

          <input
            type="number"
            placeholder="Enter amount in INR"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />

          <small className="amount-help">
            Enter the amount in Indian Rupees.
            It will be converted automatically for display.
          </small>
        </div>

        <div className="form-group">
          <label>Category</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Food">Food</option>
            <option value="Travel">Travel</option>
            <option value="Shopping">Shopping</option>
            <option value="Education">Education</option>
            <option value="Healthcare">Healthcare</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Bills">Bills</option>
            <option value="Others">Others</option>
          </select>
        </div>

        <div className="form-group">
          <label>Date</label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>

          <input
            type="text"
            placeholder="What did you spend on?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="add-expense-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Add Expense"}
        </button>

      </form>
    </div>
  );
}

export default ExpenseForm;
