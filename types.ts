export type Person = 'Alvaro' | 'Rebeca';
export type ExpenseOwner = Person | 'Compartido';

export interface IncomeData {
  netSalary: number;
  groceryVouchers: number;
  otherVouchers: number; // Rest/Gas
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  owner: ExpenseOwner;
}

export interface InvestmentData {
  capital: number;
  rate: number;
}

export interface Bonus {
  id: string;
  name: string;
  amount: number;
  monthIndex: number; // 0 = Jan, 6 = July, 11 = Dec
  owner: Person;
  isFlexible?: boolean;
  toInvestPercent: number; // 0 to 100. (100 = All to Personal Investment, 0 = All to Joint Goals)
}

export interface JointGoal {
  id: string;
  name: string;
  percentage: number; // 0-100 allocation of the joint fund
  currentSavingsAlvaro: number; // Initial capital from Alvaro
  currentSavingsRebeca: number; // Initial capital from Rebeca
}