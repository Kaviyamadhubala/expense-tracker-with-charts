
import ExpenseCharts from "../components/ExpenseCharts";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../context/ExpenseContext";
import { useCurrency } from "../context/CurrencyContext";
import ExportPDF from "../components/ExportPDF";
import Budget from "../components/Budget";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

import "./Dashboard.css";
function Dashboard() {
  const { user, logout } = useAuth();
  const { expenses, loading } = useExpenses();

  const {
    currency,
    setCurrency,
    formatAmount,
    ratesLoading,
    ratesError,
  } = useCurrency();

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyExpenses = expenses
    .filter((expense) => expense.date?.startsWith(currentMonth))
    .reduce(
      (total, expense) => total + Number(expense.amount || 0),
      0
    );

  const totalTransactions = expenses.length;

  const displayAmount = (amount) => {
    if (currency !== "INR" && ratesLoading) {
      return "Loading rates...";
    }

    if (currency !== "INR" && ratesError) {
      return "Rate unavailable";
    }

    return formatAmount(amount);
  };

  return (
    <div className="dashboard">

      {/* Navbar */}
      <nav className="dashboard-navbar">
        <h2>Expense Tracker</h2>

        <div className="user-info">

          {/* Currency Selector */}
          <select
            className="currency-selector"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            aria-label="Select currency"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>

          <img
            src={
              user?.photoURL ||
              "https://ui-avatars.com/api/?name=User"
            }
            alt="Profile"
          />

          <span>{user?.displayName || user?.email}</span>

          <button onClick={logout}>Logout</button>

        </div>
      </nav>

      <main className="dashboard-content">

        <div className="dashboard-heading">
            <h1>Dashboard</h1>
            <p>Track and manage your daily expenses.</p>

            <ExportPDF />
        </div>

        {/* Summary Cards */}
        <div className="summary-cards">

          <div className="summary-card purple">
            <h3>Total Expenses</h3>
            <h2>{displayAmount(totalExpenses)}</h2>
          </div>

          <div className="summary-card pink">
            <h3>This Month</h3>
            <h2>{displayAmount(monthlyExpenses)}</h2>
          </div>

          <div className="summary-card blue">
            <h3>Total Transactions</h3>
            <h2>{totalTransactions}</h2>
          </div>

        </div>

        {ratesError && currency !== "INR" && (
          <p className="currency-error">
            Exchange rates could not be loaded.
            Please try again later or select INR.
          </p>
        )}

        {loading ? (
          <p className="dashboard-loading">
            Loading your expenses...
          </p>
        ) : (
          <div className="dashboard-sections">

            <section>
              <ExpenseForm />
            </section>

            <section>
              <ExpenseList />
            </section>

            <section>
              <ExpenseCharts />
            </section>

            <section>
              <Budget />
            </section>

          </div>
        )}

      </main>
    </div>
  );
}

export default Dashboard;
