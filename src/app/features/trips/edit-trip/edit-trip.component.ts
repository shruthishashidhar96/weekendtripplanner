import { Component, OnInit, inject, signal } from '@angular/core'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { TripService } from '../../../core/services/trip.service'

@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './edit-trip.component.html'
})
export class EditTrip implements OnInit {
  private fb = inject(FormBuilder).nonNullable
  private route = inject(ActivatedRoute)
  private router = inject(Router)
  private tripService = inject(TripService)

  tripId = ''

  loading = signal(true)
  saving = signal(false)
  errorMessage = signal('')

  tripForm = this.fb.group({
    title: ['', Validators.required],
    destination: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    budget: [0, [Validators.required, Validators.min(0)]],
    description: ['']
  })

  ngOnInit (): void {
    this.tripId = this.route.snapshot.paramMap.get('id') || ''

    if (!this.tripId) {
      this.errorMessage.set('Trip ID is missing.')
      this.loading.set(false)
      return
    }

    this.loadTrip()
  }

 loadTrip(): void {
  this.tripService.getTripById(this.tripId).subscribe({
    next: (trip) => {

      console.log('Trip received from API:', trip);

      this.tripForm.patchValue({
        title: trip.title,
        destination: trip.destination,

        startDate: trip.startDate
          ? new Date(trip.startDate).toISOString().split('T')[0]
          : '',

        endDate: trip.endDate
          ? new Date(trip.endDate).toISOString().split('T')[0]
          : '',

        budget: trip.budget,
        description: trip.description || ''
      });

      this.loading.set(false);
    },

    error: (error) => {
      console.error('Error loading trip:', error);
      this.errorMessage.set('Unable to load trip.');
      this.loading.set(false);
    }
  });
}

  updateTrip (): void {
    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched()
      return
    }

    this.saving.set(true)

    const updatedTrip = this.tripForm.getRawValue()

    this.tripService.updateTrip(this.tripId, updatedTrip).subscribe({
      next: () => {
        this.saving.set(false)
        this.router.navigate(['/trips', this.tripId])
      },
      error: () => {
        this.saving.set(false)
        this.errorMessage.set('Unable to update trip. Please try again.')
      }
    })
  }
}
