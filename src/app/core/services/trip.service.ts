import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { CreateTrip, Trip } from '../../features/dashboard/trip.model'

@Injectable({
  providedIn: 'root'
})
export class TripService {
  private http = inject(HttpClient)

  private apiUrl = 'http://localhost:3000/api/trips'

  getTrips (): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.apiUrl)
  }

  createTrip (trip: CreateTrip): Observable<Trip> {
    return this.http.post<Trip>(this.apiUrl, trip)
  }
  getTripById (id: string): Observable<Trip> {
    return this.http.get<Trip>(`${this.apiUrl}/${id}`)
  }
  updateTrip (id: string, trip: Partial<Trip>): Observable<Trip> {
    return this.http.put<Trip>(`${this.apiUrl}/${id}`, trip)
  }
  deleteTrip (id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`)
  }
}

