import { CarType } from "../models/CarType";
import { Reservation } from "../models/Reservation";
import { ReservationRepository } from "../repositories/ReservationRepository";

describe("ReservationRepository", () => {
  let repo: ReservationRepository;
  let res1: Reservation;
  let res2: Reservation;
  let res3: Reservation;

  beforeEach(() => {
    repo = new ReservationRepository();
    const start1 = new Date("2026-10-01");
    const start2 = new Date("2026-10-05");
    const start3 = new Date("2026-10-10");

    res1 = new Reservation(CarType.sedan, start1, 3); // Oct 1-4
    res2 = new Reservation(CarType.suv, start2, 2); // Oct 5-7
    res3 = new Reservation(CarType.sedan, start3, 1); // Oct 10-11
  });

  test("should start with empty reservations", () => {
    expect(repo.reservations).toEqual([]);
  });

  test("should add reservations", () => {
    repo.addReservation(res1);
    expect(repo.reservations).toHaveLength(1);
    expect(repo.reservations[0]).toBe(res1);
  });

  test("should find reservation by ID", () => {
    repo.addReservation(res1);
    repo.addReservation(res2);

    expect(repo.findById(res1.id)).toBe(res1);
    expect(repo.findById(res2.id)).toBe(res2);
    expect(repo.findById("nonexistent")).toBeUndefined();
  });

  test("should delete reservation by ID", () => {
    repo.addReservation(res1);
    repo.addReservation(res2);

    repo.deleteReservation(res1.id);
    expect(repo.reservations).toHaveLength(1);
    expect(repo.reservations[0]).toBe(res2);
    expect(repo.findById(res1.id)).toBeUndefined();
  });

  test("should not fail when deleting non-existent ID", () => {
    repo.addReservation(res1);
    repo.deleteReservation("nonexistent");
    expect(repo.reservations).toHaveLength(1);
  });

  test("should find reservations by date range without car type filter", () => {
    repo.addReservation(res1);
    repo.addReservation(res2);
    repo.addReservation(res3);

    const results = repo.findByDateRange(
      new Date("2026-10-02"),
      new Date("2026-10-06"),
    );
    expect(results).toHaveLength(2); // res1 and res2 overlap
    expect(results).toContain(res1);
    expect(results).toContain(res2);
  });

  test("should find reservations by date range with car type filter", () => {
    repo.addReservation(res1);
    repo.addReservation(res2);
    repo.addReservation(res3);

    const results = repo.findByDateRange(
      new Date("2026-10-01"),
      new Date("2026-10-12"),
      CarType.sedan,
    );
    expect(results).toHaveLength(2); // res1 and res3
    expect(results).toContain(res1);
    expect(results).toContain(res3);
  });

  test("should return empty array for no overlapping reservations", () => {
    repo.addReservation(res1);

    const results = repo.findByDateRange(
      new Date("2026-10-05"),
      new Date("2026-10-07"),
    );
    expect(results).toEqual([]);
  });

  test("should handle exact date matches", () => {
    repo.addReservation(res1); // Oct 1-4

    const results = repo.findByDateRange(
      new Date("2026-10-01"),
      new Date("2026-10-04"),
    );
    expect(results).toHaveLength(1);
    expect(results[0]).toBe(res1);
  });

  test("should handle partial overlaps", () => {
    repo.addReservation(res1); // Oct 1-4

    const results = repo.findByDateRange(
      new Date("2026-09-30"),
      new Date("2026-10-02"),
    );
    expect(results).toHaveLength(1);
    expect(results[0]).toBe(res1);
  });

  test("should throw error for invalid startDate", () => {
    expect(() => {
      repo.findByDateRange(new Date("invalid"), new Date("2026-10-02"));
    }).toThrow("startDate must be a valid Date");
  });

  test("should throw error for invalid endDate", () => {
    expect(() => {
      repo.findByDateRange(new Date("2026-10-01"), new Date("invalid"));
    }).toThrow("endDate must be a valid Date");
  });

  test("should throw error when startDate is not before endDate", () => {
    expect(() => {
      repo.findByDateRange(new Date("2026-10-02"), new Date("2026-10-01"));
    }).toThrow("startDate must be before endDate");
  });
});
