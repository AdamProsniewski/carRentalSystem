import { CarType } from "../models/CarType";
import { Fleet } from "../models/Fleet";
import { Reservation } from "../models/Reservation";
import { ReservationRepository } from "../repositories/ReservationRepository";

export class ReservationService {
  constructor(
    private fleet: Fleet,
    private reservationRepository: ReservationRepository,
  ) {}

  reserve(carType: CarType, startDate: Date, durationDays: number): string {
    const newReservation = new Reservation(carType, startDate, durationDays);

    const availableCarsNumber = this.getAvailableCount(
      newReservation.startDate,
      newReservation.endDate,
      newReservation.carType,
    );

    if (availableCarsNumber > 0) {
      this.reservationRepository.addReservation(newReservation);
      return newReservation.id;
    } else {
      throw new Error(
        `No cars available for ${carType} from ${startDate.toDateString()} for ${durationDays} days`,
      );
    }
  }

  cancel(reservationId: string) {
    this.reservationRepository.deleteReservation(reservationId);
  }

  getAvailableCount(startDate: Date, endDate: Date, carType: CarType): number {
    const totalCars = this.fleet.getLimit(carType);
    if (totalCars === 0) {
      return 0;
    }
    return Math.max(
      0,
      totalCars -
        this.reservationRepository.findByDateRange(startDate, endDate, carType)
          .length,
    );
  }
}
