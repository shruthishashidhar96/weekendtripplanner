export interface Expense {
  _id: string;
  tripId: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
}

export interface CreateExpense {
  title: string;
  amount: number;
  category: string;
  date: string;
  notes: string;
}