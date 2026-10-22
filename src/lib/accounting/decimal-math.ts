import Decimal from 'decimal.js';

// Configure Decimal for financial precision
Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -7,
  toExpPos: 21,
});

export class Money {
  private value: Decimal;

  constructor(amount: number | string | Decimal = 0) {
    this.value = new Decimal(amount || 0);
  }

  static from(amount: number | string | Decimal = 0): Money {
    return new Money(amount);
  }

  add(other: number | string | Decimal | Money): Money {
    const val = other instanceof Money ? other.value : new Decimal(other || 0);
    return new Money(this.value.plus(val));
  }

  sub(other: number | string | Decimal | Money): Money {
    const val = other instanceof Money ? other.value : new Decimal(other || 0);
    return new Money(this.value.minus(val));
  }

  mul(other: number | string | Decimal | Money): Money {
    const val = other instanceof Money ? other.value : new Decimal(other || 0);
    return new Money(this.value.times(val));
  }

  div(other: number | string | Decimal | Money): Money {
    const val = other instanceof Money ? other.value : new Decimal(other || 0);
    if (val.isZero()) {
      throw new Error('Division by zero in financial calculation');
    }
    return new Money(this.value.dividedBy(val));
  }

  equals(other: number | string | Decimal | Money): boolean {
    const val = other instanceof Money ? other.value : new Decimal(other || 0);
    return this.value.equals(val);
  }

  isZero(): boolean {
    return this.value.isZero();
  }

  isPositive(): boolean {
    return this.value.isPositive() && !this.value.isZero();
  }

  isNegative(): boolean {
    return this.value.isNegative();
  }

  toNumber(): number {
    return this.value.toNumber();
  }

  toFixed(digits: number = 2): string {
    return this.value.toFixed(digits);
  }

  toDbPrecision(): string {
    return this.value.toFixed(4);
  }

  toString(): string {
    return this.value.toFixed(2);
  }
}
