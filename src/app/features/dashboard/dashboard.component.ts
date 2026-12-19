import { Component, OnInit, inject, signal, computed } from '@angular/core'

import { CurrencyPipe, DatePipe } from '@angular/common'
import { RouterLink } from '@angular/router'
import { TripService } from '../../core/services/trip.service'
import { Trip } from './trip.model'
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class Dashboard implements OnInit {
  private tripService = inject(TripService)

  trips = signal<Trip[]>([])

  loading = signal(true)

  error = signal('')

  totalTrips = computed(() => this.trips().length)

  totalBudget = computed(() => this.trips().reduce((total, trip) => total + trip.budget, 0))

  // Search input
  searchText = signal('')

  // Selected trip filter
  selectedFilter = signal<'all' | 'upcoming' | 'past'>('all')

  // Selected sorting option
  sortOrder = signal<'soonest' | 'latest'>('soonest')

  filteredTrips = computed(() => {

  const trips = this.trips();
  const search = this.searchText().toLowerCase().trim();
  const filter = this.selectedFilter();
  const sort = this.sortOrder();

  // Today's date in YYYY-MM-DD format
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  // Search by title or destination
  let result = trips.filter(trip =>
    trip.title.toLowerCase().includes(search) ||
    trip.destination.toLowerCase().includes(search)
  );

  // Filter by trip dates
  if (filter === 'upcoming') {
    result = result.filter(trip =>
      trip.endDate.substring(0, 10) >= todayString
    );
  }

  if (filter === 'past') {
    result = result.filter(trip =>
      trip.endDate.substring(0, 10) < todayString
    );
  }

  // Sort by start date
  result = [...result].sort((a, b) => {
    const comparison = a.startDate.localeCompare(b.startDate);

    return sort === 'soonest' ? comparison : -comparison;
  });

  return result;
});



  ngOnInit (): void {
    this.loadTrips()
  }

  loadTrips (): void {
    this.tripService.getTrips().subscribe({
      next: data => {
        this.trips.set(data)
        this.loading.set(false)
      },

      error: err => {
        console.error('Error loading trips:', err)
        this.error.set('Unable to load trips. Please try again.')
        this.loading.set(false)
      }
    })
  }
}
