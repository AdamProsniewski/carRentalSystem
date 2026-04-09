import { CarType } from "../models/CarType";
import { Reservation } from "../models/Reservation";

describe("Reservation", () => {
  const startDate = new Date("2026-10-01");

  test("should create a reservation with valid inputs", () => {
    const reservation = new Reservation(CarType.sedan, startDate, 3);

    expect(reservation.carType).toBe(CarType.sedan);
    expect(reservation.startDate).toBe(startDate);
    expect(reservation.durationDays).toBe(3);
    expect(reservation.endDate.getTime()).toBe(
      new Date("2026-10-04").getTime(),
    );
    expect(reservation.id).toBeDefined();
    expect(typeof reservation.id).toBe("string");
  });

  test("should throw error for non-positive durationDays", () => {
    expect(() => new Reservation(CarType.sedan, startDate, 0)).toThrow(
      "durationDays must be a positive whole number",
    );
    expect(() => new Reservation(CarType.sedan, startDate, -1)).toThrow(
      "durationDays must be a positive whole number",
    );
  });

  test("should throw error for non-integer durationDays", () => {
    expect(() => new Reservation(CarType.sedan, startDate, 1.5)).toThrow(
      "durationDays must be a positive whole number",
    );
  });

  test("should calculate endDate correctly for different durations", () => {
    const res1 = new Reservation(CarType.suv, startDate, 1);
    expect(res1.endDate.getTime()).toBe(new Date("2026-10-02").getTime());

    const res2 = new Reservation(CarType.van, startDate, 7);
    expect(res2.endDate.getTime()).toBe(new Date("2026-10-08").getTime());
  });

  test("should throw error for invalid startDate", () => {
    const invalidDate = new Date("invalid");
    expect(() => new Reservation(CarType.sedan, invalidDate, 1)).toThrow(
      "startDate must be a valid Date",
    );
  });

  test("should throw error for past startDate", () => {
    const pastDate = new Date("2020-01-01");
    expect(() => new Reservation(CarType.sedan, pastDate, 1)).toThrow(
      "startDate must be in the future",
    );
  });
});
