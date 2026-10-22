import { describe, it, expect } from 'vitest';
import { Money } from '../decimal-math';
import { AccountingService } from '../accounting-service';

describe('Exact Decimal Financial Math (Money)', () => {
  it('prevents standard IEEE 754 floating point errors (0.1 + 0.2 === 0.30)', () => {
    // In standard JS: 0.1 + 0.2 = 0.30000000000000004
    const a = Money.from('0.1');
    const b = Money.from('0.2');
    const sum = a.add(b);

    expect(sum.toFixed(2)).toBe('0.30');
    expect(sum.toDbPrecision()).toBe('0.3000');
    expect(sum.equals('0.3')).toBe(true);
  });

  it('performs exact multiplication and division without drift', () => {
    // 10,000 bags of cement @ 545.75 BDT
    const quantity = Money.from('10000');
    const unitPrice = Money.from('545.75');
    const total = quantity.mul(unitPrice);

    expect(total.toFixed(2)).toBe('5457500.00');

    // Division by 3 with half-up rounding
    const portion = total.div(3);
    expect(portion.toFixed(2)).toBe('1819166.67');
  });

  it('handles negative subtractions and zero checks', () => {
    const balance = Money.from('150000.50');
    const payment = Money.from('150000.50');
    const remaining = balance.sub(payment);

    expect(remaining.isZero()).toBe(true);
    expect(remaining.toFixed(2)).toBe('0.00');

    const overpayment = payment.add('500');
    const negativeRem = balance.sub(overpayment);
    expect(negativeRem.isNegative()).toBe(true);
    expect(negativeRem.toFixed(2)).toBe('-500.00');
  });
});

describe('Accounting Balance Invariants', () => {
  it('validates a perfectly balanced journal entry', () => {
    const lines = [
      {
        accountId: 'acc-expense',
        debitAmount: '50000.0000',
        creditAmount: '0.0000',
      },
      {
        accountId: 'acc-cash',
        debitAmount: '0.0000',
        creditAmount: '50000.0000',
      },
    ];

    const result = AccountingService.validateBalance(lines);
    expect(result.isBalanced).toBe(true);
    expect(result.totalDebit).toBe('50000.0000');
    expect(result.totalCredit).toBe('50000.0000');
    expect(result.difference).toBe('0.0000');
  });

  it('flags an unbalanced entry when debits do not equal credits', () => {
    const lines = [
      {
        accountId: 'acc-expense',
        debitAmount: '75000.0000',
        creditAmount: '0.0000',
      },
      {
        accountId: 'acc-cash',
        debitAmount: '0.0000',
        creditAmount: '74999.9900', // 1 cent difference
      },
    ];

    const result = AccountingService.validateBalance(lines);
    expect(result.isBalanced).toBe(false);
    expect(result.totalDebit).toBe('75000.0000');
    expect(result.totalCredit).toBe('74999.9900');
    expect(result.difference).toBe('0.0100');
  });

  it('validates complex multi-line split transactions (e.g. Contractor bill with retention and advance deduction)', () => {
    // Gross bill: 500,000.00
    // Retention (5%): 25,000.00
    // Advance recovery: 50,000.00
    // Net Payable: 425,000.00
    // Total Debit = 500,000.00
    // Total Credit = 425,000.00 + 25,000.00 + 50,000.00 = 500,000.00
    const lines = [
      {
        accountId: '5030', // Dr. Subcontractor Expense
        debitAmount: '500000.0000',
        creditAmount: '0.0000',
      },
      {
        accountId: '2020', // Cr. Contractor Payables
        debitAmount: '0.0000',
        creditAmount: '425000.0000',
      },
      {
        accountId: '2030', // Cr. Retention Withheld
        debitAmount: '0.0000',
        creditAmount: '25000.0000',
      },
      {
        accountId: '1040', // Cr. Advance Recovery
        debitAmount: '0.0000',
        creditAmount: '50000.0000',
      },
    ];

    const result = AccountingService.validateBalance(lines);
    expect(result.isBalanced).toBe(true);
    expect(result.totalDebit).toBe('500000.0000');
    expect(result.totalCredit).toBe('500000.0000');
    expect(result.difference).toBe('0.0000');
  });
});
