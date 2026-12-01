
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

import { useExpenses } from "../context/ExpenseContext";
import { useCurrency } from "../context/CurrencyContext";
import { useAuth } from "../context/AuthContext";

import "./ExportPDF.css";

function ExportPDF() {
  const { expenses, loading } = useExpenses();
  const { currency, convertAmount, ratesLoading, ratesError } = useCurrency();
  const { user } = useAuth();

  // Format the amount using a currency code for PDF compatibility
  const formatPdfAmount = (amount) => {
    const converted = convertAmount(amount);

    return `${currency} ${Number(converted).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleExport = () => {
    if (loading) {
      alert("Please wait until expenses finish loading.");
      return;
    }

    if (currency !== "INR" && ratesLoading) {
      alert("Please wait until exchange rates finish loading.");
      return;
    }

    if (currency !== "INR" && ratesError) {
      alert("Exchange rates are unavailable. Please select INR or try again.");
      return;
    }

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const currentDate = new Date().toLocaleDateString("en-IN");

      // PDF heading
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(85, 45, 165);

      doc.text("Expense Tracker Report", 14, 20);

      // User details
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);

      doc.text(
        `User: ${user?.displayName || user?.email || "User"}`,
        14,
        30
      );

      doc.text(`Generated Date: ${currentDate}`, 14, 37);
      doc.text(`Selected Currency: ${currency}`, 14, 44);

      // Calculate total in base INR, then convert for display
      const totalExpenses = expenses.reduce(
        (total, expense) =>
          total + Number(expense.amount || 0),
        0
      );

      // Summary
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(50, 50, 50);

      doc.text(
        `Total Expenses: ${formatPdfAmount(totalExpenses)}`,
        14,
        55
      );

      doc.text(
        `Total Transactions: ${expenses.length}`,
        14,
        63
      );

      if (expenses.length === 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.text("No expenses available.", 14, 78);
      } else {
        // Sort expenses by date
        const sortedExpenses = [...expenses].sort(
          (a, b) => (b.date || "").localeCompare(a.date || "")
        );

        // Prepare table data
        const tableRows = sortedExpenses.map((expense) => [
          expense.date || "-",
          expense.category || "Others",
          expense.description || "-",
          formatPdfAmount(Number(expense.amount || 0)),
        ]);

        // Generate PDF table
        autoTable(doc, {
          startY: 72,

          head: [
            [
              "Date",
              "Category",
              "Description",
              `Amount (${currency})`,
            ],
          ],

          body: tableRows,

          theme: "grid",

          styles: {
            font: "helvetica",
            fontSize: 9,
            cellPadding: 3,
            overflow: "linebreak",
            textColor: [50, 50, 50],
          },

          headStyles: {
            fillColor: [105, 65, 190],
            textColor: [255, 255, 255],
            fontStyle: "bold",
          },

          alternateRowStyles: {
            fillColor: [246, 243, 253],
          },

          columnStyles: {
            0: { cellWidth: 28 },
            1: { cellWidth: 34 },
            2: { cellWidth: "auto" },
            3: { cellWidth: 38, halign: "right" },
          },

          margin: {
            left: 14,
            right: 14,
            bottom: 18,
          },

          didDrawPage: (data) => {
            const pageHeight = doc.internal.pageSize.height;

            doc.setFontSize(8);
            doc.setTextColor(120, 120, 120);

            doc.text(
              `Expense Tracker | Page ${data.pageNumber}`,
              14,
              pageHeight - 8
            );
          },
        });
      }

      // Download PDF
      const fileName = `expense-report-${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`;

      doc.save(fileName);

    } catch (error) {
      console.error("PDF export error:", error);
      alert("Unable to generate PDF. Please try again.");
    }
  };

  return (
    <button
      type="button"
      className="export-pdf-btn"
      onClick={handleExport}
      disabled={loading || (currency !== "INR" && (ratesLoading || ratesError))}
    >
      Download Expense Report (PDF)
    </button>
  );
}

export default ExportPDF;
