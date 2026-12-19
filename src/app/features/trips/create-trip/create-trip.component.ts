import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import { TripService } from '../../../core/services/trip.service';
import { CreateTrip } from '../../dashboard/trip.model';

@Component({
  selector: 'app-create-trip',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './create-trip.component.html',
  styleUrl: './create-trip.component.scss'
})
export class CreateTripComponent {

  private fb = inject(FormBuilder).nonNullable;

  private tripService = inject(TripService);

  private router = inject(Router);

  submitting = signal(false);

  error = signal('');

  tripForm = this.fb.group({

    title: ['', Validators.required],

    destination: ['', Validators.required],

    startDate: ['', Validators.required],

    endDate: ['', Validators.required],

    budget: [0, [
      Validators.required,
      Validators.min(0)
    ]],

    description: ['']

  });


  onSubmit(): void {

    if (this.tripForm.invalid) {

      this.tripForm.markAllAsTouched();

      return;

    }

    const trip: CreateTrip = this.tripForm.getRawValue();

    this.submitting.set(true);

    this.error.set('');

    this.tripService.createTrip(trip).subscribe({

      next: (response) => {

        console.log('Trip created successfully:', response);

        this.submitting.set(false);

        this.router.navigate(['/']);

      },

      error: (err) => {

        console.error('Error creating trip:', err);

        this.error.set(
          err.error?.message || 'Unable to create trip.'
        );

        this.submitting.set(false);

      }

    });

    
  }
  routerBack(): void {
  this.router.navigate(['/']);
}

}