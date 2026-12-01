
import { useMemo } from "react";
import { useExpenses } from "../context/ExpenseContext";
import { useCurrency } from "../context/CurrencyContext";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie, Line } from "react-chartjs-2";

import "./ExpenseCharts.css";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function ExpenseCharts() {
  const { expenses } = useExpenses();

  const {
    currency,
    convertAmount,
    ratesLoading,
    ratesError
  } = useCurrency();

  // Format values using the selected currency
  const formatChartAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  // =====================================
  // 1. MONTHLY SPENDING - BAR CHART
  // =====================================

  const monthlyData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const month = expense.date?.slice(0, 7);

      if (month) {
        totals[month] =
          (totals[month] || 0) +
          Number(expense.amount || 0);
      }
    });

    const months = Object.keys(totals).sort();

    return {
      labels: months,

      datasets: [
        {
          label: `Monthly Expenses (${currency})`,

          data: months.map((month) =>
            convertAmount(totals[month])
          ),

          backgroundColor: "#8054e9",
          borderRadius: 8,
        },
      ],
    };
  }, [expenses, currency, convertAmount]);

  // =====================================
  // 2. CATEGORY SPENDING - PIE CHART
  // =====================================

  const categoryData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const category = expense.category || "Others";

      totals[category] =
        (totals[category] || 0) +
        Number(expense.amount || 0);
    });

    return {
      labels: Object.keys(totals),

      datasets: [
        {
          label: "Category Expenses",

          data: Object.values(totals).map((amount) =>
            convertAmount(amount)
          ),

          backgroundColor: [
            "#8054e9",
            "#ed6ba8",
            "#4b9bea",
            "#f5a623",
            "#38b99b",
            "#e66b5b",
            "#9278ce",
            "#59b6ae",
          ],

          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    };
  }, [expenses, currency, convertAmount]);

  // =====================================
  // 3. DAILY SPENDING - LINE CHART
  // =====================================

  const dailyData = useMemo(() => {
    const totals = {};

    const currentMonth =
      new Date().toISOString().slice(0, 7);

    expenses.forEach((expense) => {
      if (expense.date?.startsWith(currentMonth)) {
        const day = expense.date;

        totals[day] =
          (totals[day] || 0) +
          Number(expense.amount || 0);
      }
    });

    const dates = Object.keys(totals).sort();

    return {
      labels: dates,

      datasets: [
        {
          label: `Daily Expenses (${currency})`,

          data: dates.map((date) =>
            convertAmount(totals[date])
          ),

          borderColor: "#ed6ba8",
          backgroundColor: "rgba(237, 107, 168, 0.15)",

          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [expenses, currency, convertAmount]);

  // =====================================
  // 4. BAR AND LINE CHART OPTIONS
  // =====================================

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "top",
      },

      tooltip: {
        callbacks: {
          label: (context) => {
            const value =
              context.parsed?.y ?? context.raw;

            return `${context.dataset.label}: ${formatChartAmount(value)}`;
          },
        },
      },
    },

    scales: {
      x: {
        grid: {
          display: false,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          callback: (value) =>
            formatChartAmount(value),
        },
      },
    },
  };

  // =====================================
  // 5. PIE CHART OPTIONS
  // No X-axis or Y-axis
  // =====================================

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: "top",
      },

      tooltip: {
        callbacks: {
          label: (context) => {
            const category = context.label;
            const amount = context.parsed;

            return `${category}: ${formatChartAmount(amount)}`;
          },
        },
      },
    },
  };

  // =====================================
  // 6. EXCHANGE RATE LOADING
  // =====================================

  if (currency !== "INR" && ratesLoading) {
    return (
      <div className="charts-container">
        <h2>Expense Analytics</h2>
        <p>Loading exchange rates for charts...</p>
      </div>
    );
  }

  if (currency !== "INR" && ratesError) {
    return (
      <div className="charts-container">
        <h2>Expense Analytics</h2>

        <p>
          Exchange rates are unavailable.
          Please select INR or try again later.
        </p>
      </div>
    );
  }

  // =====================================
  // 7. DISPLAY ALL THREE CHARTS
  // =====================================

  return (
    <div className="charts-container">

      <h2>Expense Analytics</h2>

      <div className="charts-grid">

        {/* Monthly Bar Chart */}
        <div className="chart-card">

          <h3>Monthly Spending</h3>

          <div className="chart-area">
            <Bar
              data={monthlyData}
              options={chartOptions}
            />
          </div>

        </div>

        {/* Category Pie Chart */}
        <div className="chart-card">

          <h3>Category-wise Spending</h3>

          <div className="chart-area">
            <Pie
              data={categoryData}
              options={pieOptions}
            />
          </div>

        </div>

        {/* Daily Line Chart */}
        <div className="chart-card line-chart-card">

          <h3>Daily Spending</h3>

          <div className="chart-area">
            <Line
              data={dailyData}
              options={chartOptions}
            />
          </div>

        </div>

      </div>

    </div>
  );
}

export default ExpenseCharts;
