import { Component, OnInit, inject, signal, computed } from '@angular/core'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { TripService } from '../../../core/services/trip.service'
import { Trip } from '../../dashboard/trip.model'
import { ExpenseService } from '../../../core/services/expense.service'
import { Expense } from './expense.model'
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CurrencyPipe, DecimalPipe  } from '@angular/common';

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, CurrencyPipe, DecimalPipe],
  templateUrl: './trip-details.component.html'
})
export class TripDetails implements OnInit {
  private route = inject(ActivatedRoute)
  private tripService = inject(TripService)
  private expenseService = inject(ExpenseService)
  trip = signal<Trip | null>(null)
  router = inject(Router)
  loading = signal(true)
  errorMessage = signal('')
  tripId: string = this.route.snapshot.paramMap.get('id') ?? ''
  expenses = signal<Expense[]>([])
  expenseLoading = signal(false)
  expenseError = signal('')

  totalSpent = computed(() =>
  this.expenses().reduce(
    (total, expense) => total + expense.amount,
    0
  )
);

remainingBudget = computed(() =>
  (this.trip()?.budget ?? 0) - this.totalSpent()
);

  formatDate (date: string): string {
    if (!date) return ''

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    })
  }
loadExpenses(): void {
  this.expenseLoading.set(true);
  this.expenseError.set('');

  this.expenseService.getExpenses(this.tripId).subscribe({
    next: data => {
      this.expenses.set(data);
      this.expenseLoading.set(false);
    },
    error: error => {
      console.error('Load expenses error:', error);
      this.expenseError.set('Unable to load expenses.');
      this.expenseLoading.set(false);
    }
  });
}

budgetPercentage = computed(() => {
  const budget = this.trip()?.budget ?? 0;

  if (budget <= 0) return 0;

  return Math.min((this.totalSpent() / budget) * 100, 100);
});

private fb = inject(FormBuilder).nonNullable;

expenseForm = this.fb.group({
  title: ['', Validators.required],
  amount: [0, [Validators.required, Validators.min(0.01)]],
  category: ['Food', Validators.required],
  date: [new Date().toISOString().substring(0, 10), Validators.required],
  notes: ['']
});
addExpense(): void {
  if (this.expenseForm.invalid) {
    this.expenseForm.markAllAsTouched();
    return;
  }

  const expenseData = this.expenseForm.getRawValue();

  this.expenseService.createExpense(this.tripId, expenseData).subscribe({
    next: () => {
      this.expenseForm.reset({
        title: '',
        amount: 0,
        category: 'Food',
        date: new Date().toISOString().substring(0, 10),
        notes: ''
      });

      this.loadExpenses();
    },
    error: error => {
      console.error('Add expense error:', error);
      this.expenseError.set('Unable to add expense.');
    }
  });
}
  ngOnInit (): void {
    if (!this.tripId) {
      this.errorMessage.set('Trip ID is missing.')
      this.loading.set(false)
      return
    }


    
    this.tripService.getTripById(this.tripId).subscribe({
      next: data => {
        this.trip.set(data)
        this.loading.set(false)
        this.loadExpenses();

      },
      error: () => {
        this.errorMessage.set('Unable to load trip details.')
        this.loading.set(false)
      }
    })
  }
  deleteTrip (): void {
    const confirmed = confirm('Are you sure you want to delete this trip?')

    if (!confirmed) {
      return
    }

    this.tripService.deleteTrip(this.tripId).subscribe({
      next: () => {
        this.router.navigate(['/'])
      },
      error: error => {
        console.error('Delete trip error:', error)
        this.errorMessage.set('Unable to delete trip.')
      }
    })
  }
}
