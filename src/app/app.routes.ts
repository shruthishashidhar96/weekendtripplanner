import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/dashboard.component';
import { CreateTripComponent } from './features/trips/create-trip/create-trip.component';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard
  },
  {
    path: 'trips/new',
    component: CreateTripComponent
  },
  {
  path: 'trips/:id',
  loadComponent: () =>
    import('./features/trips/trip-details/trip-details.component')
      .then(m => m.TripDetails)
},
{
  path: 'trips/:id/edit',
  loadComponent: () =>
    import('./features/trips/edit-trip/edit-trip.component')
      .then(m => m.EditTrip)
}
];