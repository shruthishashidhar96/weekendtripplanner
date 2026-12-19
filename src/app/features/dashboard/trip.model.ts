export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  description: string;
  emoji: string;
}

export interface CreateTrip {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  description: string;
}