import { CarType } from "../models/CarType";
import { Reservation } from "../models/Reservation";

export class ReservationRepository {
  private _reservations: Reservation[] = [];

  get reservations() {
    return [...this._reservations];
  }

  addReservation(reservation: Reservation) {
    this._reservations.push(reservation);
  }

  findById(id: string): Reservation | undefined {
    return this._reservations.find((r) => r.id === id);
  }

  deleteReservation(id: string): void {
    this._reservations = this._reservations.filter((r) => r.id !== id);
  }

  findByDateRange(
    startDate: Date,
    endDate: Date,
    carType?: CarType,
  ): Reservation[] {
    if (!(startDate instanceof Date) || isNaN(startDate.getTime())) {
      throw new Error("startDate must be a valid Date");
    }
    if (!(endDate instanceof Date) || isNaN(endDate.getTime())) {
      throw new Error("endDate must be a valid Date");
    }
    if (startDate >= endDate) {
      throw new Error("startDate must be before endDate");
    }
    return this._reservations.filter(
      (r) =>
        r.startDate < endDate &&
        r.endDate > startDate &&
        (carType === undefined || r.carType === carType),
    );
  }
}
