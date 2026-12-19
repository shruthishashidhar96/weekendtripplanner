import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Expense, CreateExpense } from '../../features/trips/trip-details/expense.model';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  getExpenses(tripId: string): Observable<Expense[]> {
    return this.http.get<Expense[]>(
      `${this.apiUrl}/trips/${tripId}/expenses`
    );
  }

  createExpense(tripId: string, expense: CreateExpense): Observable<Expense> {
    return this.http.post<Expense>(
      `${this.apiUrl}/trips/${tripId}/expenses`,
      expense
    );
  }

  deleteExpense(expenseId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/expenses/${expenseId}`
    );
  }
}