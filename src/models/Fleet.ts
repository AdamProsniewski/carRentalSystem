import { CarType } from "./CarType";

export class Fleet {
  private static instance: Fleet;
  private limits: Map<CarType, number>;

  private constructor() {
    this.limits = new Map(Object.values(CarType).map((type) => [type, 0]));
  }

  static getInstance(): Fleet {
    if (!Fleet.instance) {
      Fleet.instance = new Fleet();
    }
    return Fleet.instance;
  }

  setLimit(carType: CarType, limit: number): void {
    this.limits.set(carType, limit);
  }

  getLimit(carType: CarType): number {
    return this.limits.get(carType) ?? 0;
  }
}
