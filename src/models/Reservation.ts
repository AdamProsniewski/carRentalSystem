import { CarType } from "./CarType";

export class Reservation {
  public endDate: Date;
  public readonly id: string = crypto.randomUUID();
  constructor(
    public carType: CarType,
    public startDate: Date,
    public durationDays: number,
  ) {
    if (!Number.isInteger(durationDays) || durationDays <= 0) {
      throw new Error("durationDays must be a positive whole number");
    }
    if (!(startDate instanceof Date) || isNaN(startDate.getTime())) {
      throw new Error("startDate must be a valid Date");
    }
    if (startDate.getTime() < Date.now()) {
      throw new Error("startDate must be in the future");
    }
    const end = new Date(startDate);
    end.setDate(end.getDate() + durationDays);
    this.endDate = end;
  }
}
