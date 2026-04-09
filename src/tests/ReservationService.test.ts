import { CarType } from "../models/CarType";
import { Fleet } from "../models/Fleet";
import { Reservation } from "../models/Reservation";
import { ReservationRepository } from "../repositories/ReservationRepository";
import { ReservationService } from "../services/ReservationService";

describe("ReservationService", () => {
  let fleet: Fleet;
  let repo: ReservationRepository;
  let service: ReservationService;

  beforeEach(() => {
    (Fleet as any).instance = null;
    fleet = Fleet.getInstance();
    repo = new ReservationRepository();
    service = new ReservationService(fleet, repo);

    fleet.setLimit(CarType.sedan, 2);
    fleet.setLimit(CarType.suv, 3);
    fleet.setLimit(CarType.van, 1);
  });

  describe("Check availability", () => {
    test("should return total limit when no reservations", () => {
      const start = new Date("2026-10-01");
      const end = new Date("2026-10-03");

      expect(service.getAvailableCount(start, end, CarType.sedan)).toBe(2);
      expect(service.getAvailableCount(start, end, CarType.suv)).toBe(3);
    });

    test("should return 0 for car type with 0 limit", () => {
      fleet.setLimit(CarType.van, 0);
      const start = new Date("2026-10-01");
      const end = new Date("2026-10-03");

      expect(service.getAvailableCount(start, end, CarType.van)).toBe(0);
    });

    test("should subtract overlapping reservations", () => {
      const start = new Date("2026-10-01");
      const end = new Date("2026-10-03");

      // Reserve one sedan
      service.reserve(CarType.sedan, start, 2);

      expect(service.getAvailableCount(start, end, CarType.sedan)).toBe(1);
    });

    test("should handle multiple overlapping reservations", () => {
      const start1 = new Date("2026-10-01");
      const start2 = new Date("2026-10-02");

      service.reserve(CarType.sedan, start1, 3);
      service.reserve(CarType.sedan, start2, 1);

      const checkStart = new Date("2026-10-02");
      const checkEnd = new Date("2026-10-03");

      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(0);
    });

    test("should not count non-overlapping reservations", () => {
      const start1 = new Date("2026-10-01");
      const start2 = new Date("2026-10-05");

      service.reserve(CarType.sedan, start1, 2); // Oct 1-3
      service.reserve(CarType.sedan, start2, 2); // Oct 5-7

      const checkStart = new Date("2026-10-04");
      const checkEnd = new Date("2026-10-05");

      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(2);
    });

    test("should handle partial overlaps correctly", () => {
      const start1 = new Date("2026-10-01T10:00:00");
      const start2 = new Date("2026-10-02T09:00:00");

      service.reserve(CarType.sedan, start1, 3); // Oct 1 10:00 to Oct 4 10:00
      service.reserve(CarType.sedan, start2, 2); // Oct 2 09:00 to Oct 4 09:00, overlaps with first

      // Check availability for Oct 1 12:00 to Oct 3 12:00 (should be 0 due to overlap)
      const checkStart = new Date("2026-10-01T12:00:00");
      const checkEnd = new Date("2026-10-03T12:00:00");
      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(0);

      // Check availability after overlap ends: Oct 4 10:00 to Oct 5 10:00
      const checkStart2 = new Date("2026-10-04T10:00:00");
      const checkEnd2 = new Date("2026-10-05T10:00:00");
      expect(
        service.getAvailableCount(checkStart2, checkEnd2, CarType.sedan),
      ).toBe(2);
    });

    test("should handle multiple complex overlapping reservations", () => {
      const baseStart = new Date("2026-10-01T10:00:00");
      const checkStart = new Date("2026-10-01T10:00:00");
      const checkEnd = new Date("2026-10-06T10:00:00"); // 5-day period

      // Initial availability should be 2 (sedan limit)
      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(2);

      // First reservation: Oct 1 10:00 to Oct 4 10:00
      service.reserve(CarType.sedan, baseStart, 3);
      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(1);

      // Second reservation: Oct 2 09:00 to Oct 4 09:00, overlaps with the first reservation
      const secondStart = new Date("2026-10-02T09:00:00");
      service.reserve(CarType.sedan, secondStart, 2);
      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(0);

      // Third reservation: Oct 4 10:00 to Oct 6 10:00, starts exactly when the first reservation ends
      const thirdStart = new Date("2026-10-04T10:00:00");
      service.reserve(CarType.sedan, thirdStart, 2);
      expect(
        service.getAvailableCount(checkStart, checkEnd, CarType.sedan),
      ).toBe(0); // Still 0 because all three reservations overlap the range
    });
  });

  describe("check reservation behavior", () => {
    test("should create reservation when cars are available", () => {
      const start = new Date("2026-10-01");
      const id = service.reserve(CarType.sedan, start, 2);

      expect(id).toBeTruthy();
      expect(typeof id).toBe("string");
      expect(repo.reservations).toHaveLength(1);
      expect(repo.reservations[0].carType).toBe(CarType.sedan);
    });

    test("should return null when no cars available", () => {
      const start = new Date("2026-10-01");

      // Reserve all sedans
      service.reserve(CarType.sedan, start, 1);
      service.reserve(CarType.sedan, start, 1);

      // Try to reserve another
      expect(() => service.reserve(CarType.sedan, start, 1)).toThrow(
        "No cars available for Sedan from Thu Oct 01 2026 for 1 days",
      );
      expect(repo.reservations).toHaveLength(2);
    });

    test("should handle different car types independently", () => {
      const start = new Date("2026-10-01");

      service.reserve(CarType.sedan, start, 1);
      service.reserve(CarType.suv, start, 1);

      expect(repo.reservations).toHaveLength(2);
      expect(
        service.getAvailableCount(start, new Date("2026-10-02"), CarType.sedan),
      ).toBe(1);
      expect(
        service.getAvailableCount(start, new Date("2026-10-02"), CarType.suv),
      ).toBe(2);
    });

    test("should validate reservation creation (delegated to Reservation class)", () => {
      expect(() => service.reserve(CarType.sedan, new Date(), 0)).toThrow();
    });

    test("should throw error for invalid startDate", () => {
      const invalidDate = new Date("invalid");
      expect(() => service.reserve(CarType.sedan, invalidDate, 1)).toThrow(
        "startDate must be a valid Date",
      );
    });

    test("should throw error for past startDate", () => {
      const pastDate = new Date("2020-01-01");
      expect(() => service.reserve(CarType.sedan, pastDate, 1)).toThrow(
        "startDate must be in the future",
      );
    });
  });

  describe("cancel", () => {
    test("should remove reservation by ID", () => {
      const start = new Date("2026-10-01");
      const id = service.reserve(CarType.sedan, start, 1) as string;

      expect(repo.reservations).toHaveLength(1);

      service.cancel(id);

      expect(repo.reservations).toHaveLength(0);
      expect(repo.findById(id)).toBeUndefined();
    });

    test("should not fail when canceling non-existent ID", () => {
      service.reserve(CarType.sedan, new Date("2026-10-01"), 1);

      service.cancel("nonexistent");

      expect(repo.reservations).toHaveLength(1);
    });
  });

  describe("check integration scenario", () => {
    test("should handle complex reservation and cancellation flow", () => {
      const start1 = new Date("2026-10-01");
      const start2 = new Date("2026-10-03");

      // Reserve two sedans
      const id1 = service.reserve(CarType.sedan, start1, 2) as string;
      service.reserve(CarType.sedan, start2, 1) as string;

      expect(
        service.getAvailableCount(
          start1,
          new Date("2026-10-02"),
          CarType.sedan,
        ),
      ).toBe(1);

      // Cancel first reservation
      service.cancel(id1);

      expect(
        service.getAvailableCount(
          start1,
          new Date("2026-10-02"),
          CarType.sedan,
        ),
      ).toBe(2);

      // Now can reserve another
      const id3 = service.reserve(CarType.sedan, start1, 1) as string;
      expect(id3).toBeTruthy();
    });
  });
});
