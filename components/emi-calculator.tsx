"use client";

import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/format";

export function EmiCalculator({ defaultAmount = 10000000 }: { defaultAmount?: number }) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(8.6);
  const [years, setYears] = useState(20);

  const emi = useMemo(() => {
    const monthlyRate = rate / 12 / 100;
    const months = years * 12;
    const value = (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return Number.isFinite(value) ? Math.round(value) : 0;
  }, [amount, rate, years]);

  return (
    <div className="panel form-grid">
      <h3>
        <Calculator size={18} /> EMI affordability
      </h3>
      <div className="field">
        <label>Loan amount</label>
        <input className="input" type="number" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
      </div>
      <div className="filter-grid">
        <div className="field">
          <label>Rate %</label>
          <input className="input" type="number" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
        </div>
        <div className="field">
          <label>Years</label>
          <input className="input" type="number" value={years} onChange={(event) => setYears(Number(event.target.value))} />
        </div>
      </div>
      <div className="metric">
        <span className="muted">Estimated monthly EMI</span>
        <strong>{formatCurrency(emi, "RENT")}</strong>
      </div>
    </div>
  );
}
