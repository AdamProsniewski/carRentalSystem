import { CarType } from "../models/CarType";
import { Fleet } from "../models/Fleet";

describe("Fleet", () => {
  let fleet: Fleet;

  beforeEach(() => {
    (Fleet as any).instance = null;
    fleet = Fleet.getInstance();
  });

  test("should be a singleton", () => {
    const fleet2 = Fleet.getInstance();
    expect(fleet).toBe(fleet2);
  });

  test("should initialize limits to 0 for all car types", () => {
    expect(fleet.getLimit(CarType.sedan)).toBe(0);
    expect(fleet.getLimit(CarType.suv)).toBe(0);
    expect(fleet.getLimit(CarType.van)).toBe(0);
  });

  test("should set and get limits correctly", () => {
    fleet.setLimit(CarType.sedan, 5);
    expect(fleet.getLimit(CarType.sedan)).toBe(5);

    fleet.setLimit(CarType.suv, 10);
    expect(fleet.getLimit(CarType.suv)).toBe(10);
  });

  test("should fall back to 0 for unset car types", () => {
    // Since we initialize all to 0, but to test the ?? 0
    (fleet as any).limits.delete(CarType.van);
    expect(fleet.getLimit(CarType.van)).toBe(0);
  });
});