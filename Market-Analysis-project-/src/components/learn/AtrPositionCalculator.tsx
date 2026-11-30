'use client';

import { useState } from 'react';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const sharesFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export function AtrPositionCalculator() {
  const [accountBalance, setAccountBalance] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('0.5');
  const [entryPrice, setEntryPrice] = useState('100');
  const [atr, setAtr] = useState('2.5');
  const [multiplier, setMultiplier] = useState('1.5');

  const balance = Number(accountBalance);
  const risk = Number(riskPercent);
  const entry = Number(entryPrice);
  const atrValue = Number(atr);
  const atrMultiplier = Number(multiplier);
  const inputsValid =
    [balance, risk, entry, atrValue, atrMultiplier].every(Number.isFinite) &&
    balance > 0 &&
    risk > 0 &&
    risk <= 100 &&
    entry > 0 &&
    atrValue > 0 &&
    atrMultiplier > 0;
  const stopDistance = atrValue * atrMultiplier;
  const stopPrice = entry - stopDistance;
  const riskBudget = balance * (risk / 100);
  const valid = inputsValid && Number.isFinite(stopDistance) && Number.isFinite(riskBudget) && stopPrice > 0;
  const maxDollarRisk = valid ? riskBudget : 0;
  const shares = valid ? Math.floor(maxDollarRisk / stopDistance) : 0;
  const plannedRisk = shares * stopDistance;

  const fields = [
    { id: 'atr-account-balance', label: 'Account balance ($)', value: accountBalance, update: setAccountBalance, step: '100' },
    { id: 'atr-risk-percent', label: 'Risk budget (%)', value: riskPercent, update: setRiskPercent, step: '0.1' },
    { id: 'atr-entry-price', label: 'Entry price ($)', value: entryPrice, update: setEntryPrice, step: '0.01' },
    { id: 'atr-value', label: 'ATR value ($)', value: atr, update: setAtr, step: '0.01' },
    { id: 'atr-multiplier', label: 'ATR multiplier', value: multiplier, update: setMultiplier, step: '0.1' },
  ];

  return (
    <section
      aria-labelledby="atr-position-calculator-heading"
      className="not-prose my-6 rounded-xl border border-border/60 bg-muted/30 p-4 sm:p-6"
    >
      <h3 id="atr-position-calculator-heading" className="text-lg font-semibold">
        ATR position-size calculator
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Adjust the example inputs to see how stop distance affects a hypothetical whole-share position.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-1 block text-sm font-medium">{field.label}</label>
            <input
              id={field.id}
              type="number"
              min="0"
              step={field.step}
              inputMode="decimal"
              value={field.value}
              onChange={(event) => field.update(event.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>
        ))}
      </div>

      {!valid ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          Enter positive values for all fields, a risk budget no greater than 100%, and an entry price above the
          calculated stop.
        </p>
      ) : (
        <dl aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ['Stop-loss distance', currency.format(stopDistance)],
            ['Long stop price', currency.format(stopPrice)],
            ['Maximum dollar risk', currency.format(maxDollarRisk)],
            ['Risk per share', currency.format(stopDistance)],
            ['Maximum whole-share size', sharesFormat.format(shares)],
            ['Estimated planned risk', currency.format(plannedRisk)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border/60 bg-card p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Educational illustration only. This calculator does not place trades or account for fees, slippage, gaps,
        taxes, fractional-share rules or changes in volatility. Actual losses can exceed the planned amount.
      </p>
    </section>
  );
}
