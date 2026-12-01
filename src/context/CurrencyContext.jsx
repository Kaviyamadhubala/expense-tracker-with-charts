
import React, { createContext, useContext, useEffect, useState } from "react";

const CurrencyContext = createContext();

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(
    () => localStorage.getItem("selectedCurrency") || "INR"
  );

  const [rates, setRates] = useState({ INR: 1 });
  const [ratesLoading, setRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState("");

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setRatesLoading(true);
        setRatesError("");

        const response = await fetch(
          "https://api.frankfurter.dev/v2/rates?base=INR&quotes=USD,EUR,GBP"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch exchange rates");
        }

        const data = await response.json();

        const updatedRates = { INR: 1 };

        data.forEach((item) => {
          updatedRates[item.quote] = item.rate;
        });

        setRates(updatedRates);
      } catch (error) {
        setRatesError(error.message);
      } finally {
        setRatesLoading(false);
      }
    };

    fetchRates();
  }, []);

  const changeCurrency = (newCurrency) => {
    setCurrency(newCurrency);
    localStorage.setItem("selectedCurrency", newCurrency);
  };

  const convertAmount = (amount) => {
    const rate = rates[currency];

    if (rate === undefined) {
      return Number(amount || 0);
    }

    return Number(amount || 0) * rate;
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(convertAmount(amount));
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency: changeCurrency,
        rates,
        ratesLoading,
        ratesError,
        convertAmount,
        formatAmount,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
