import { CarType } from "./models/CarType";
import { Fleet } from "./models/Fleet";
import { ReservationRepository } from "./repositories/ReservationRepository";
import { ReservationService } from "./services/ReservationService";

const fleet = Fleet.getInstance();
const reservationRepository = new ReservationRepository();

fleet.setLimit(CarType.sedan, 1);
fleet.setLimit(CarType.suv, 5);
fleet.setLimit(CarType.van, 10);

const reservationService = new ReservationService(fleet, reservationRepository);

function checkAvailability(start: Date, end: Date, carType: CarType) {
  const available = reservationService.getAvailableCount(start, end, carType);
  console.log(
    `Available ${carType}: ${available} from ${start.toLocaleString()} to ${end.toLocaleString()}`,
  );
  return available;
}

function tryReserve(carType: CarType, start: Date, days: number) {
  try {
    const id = reservationService.reserve(carType, start, days);
    console.log(
      `Reserved ${carType} for ${days} days starting ${start.toLocaleString()}: ${id}`,
    );
    return id;
  } catch (error) {
    console.log(`Failed to reserve ${carType}: ${(error as Error).message}`);
    return null;
  }
}

const startDate = new Date();
startDate.setDate(startDate.getDate() + 1); // Set to tomorrow to ensure future date for reservations
startDate.setHours(10, 0, 0, 0); // Start the first reservation at 10:00
const endDate = new Date(startDate);
endDate.setDate(endDate.getDate() + 1);
const nextWeek = new Date(startDate);
nextWeek.setDate(nextWeek.getDate() + 7);
nextWeek.setHours(9, 0, 0, 0); // Use 09:00 for the next-week SUV example
const twoDaysMilis = 2 * 24 * 60 * 60 * 1000;

console.log("=== Example 1: Sedan Reservation ===");
checkAvailability(startDate, endDate, CarType.sedan);

const firstId = tryReserve(CarType.sedan, startDate, 1);
checkAvailability(startDate, endDate, CarType.sedan);

// Try to reserve again (should fail)
const secondId = tryReserve(CarType.sedan, startDate, 1);

if (firstId) {
  reservationService.cancel(firstId);
  console.log("Cancelled first reservation");
  checkAvailability(startDate, endDate, CarType.sedan);
}

// Now reserve again (should succeed)
const thirdId = tryReserve(CarType.sedan, startDate, 1);

console.log("\n=== Example 2: SUV Reservations ===");
checkAvailability(
  nextWeek,
  new Date(nextWeek.getTime() + twoDaysMilis),
  CarType.suv,
); // 2 days

tryReserve(CarType.suv, nextWeek, 2);
tryReserve(CarType.suv, nextWeek, 1);
tryReserve(CarType.suv, nextWeek, 1);

checkAvailability(
  nextWeek,
  new Date(nextWeek.getTime() + twoDaysMilis),
  CarType.suv,
);

console.log("\n=== Example 3: Van Availability ===");
checkAvailability(
  startDate,
  new Date(startDate.getTime() + 5 * 24 * 60 * 60 * 1000),
  CarType.van,
);

console.log("\n=== Example 4: Partial Check Overlap ===");
const partialStart = new Date(startDate);
partialStart.setDate(partialStart.getDate() + 5);
partialStart.setHours(14, 0, 0, 0);
const partialCheckStart = new Date(partialStart);
partialCheckStart.setDate(partialCheckStart.getDate() - 1); // Start check 1 day before reservation
partialCheckStart.setHours(12, 0, 0, 0);
const partialCheckEnd = new Date(partialStart);
partialCheckEnd.setDate(partialCheckEnd.getDate() + 2); // Check for 3 days total
partialCheckEnd.setHours(12, 0, 0, 0);

checkAvailability(partialCheckStart, partialCheckEnd, CarType.van);
tryReserve(CarType.van, partialStart, 2); // Reserve 2 days, overlapping with check period
checkAvailability(partialCheckStart, partialCheckEnd, CarType.van); // Should show reduced availability during overlap

console.log("\n=== Example 5: Multiple Overlapping Reservations ===");
const multiStart = new Date(startDate);
multiStart.setDate(multiStart.getDate() + 10);
multiStart.setHours(9, 0, 0, 0);
const multiCheckStart = new Date(multiStart);
const multiCheckEnd = new Date(multiStart);
multiCheckEnd.setDate(multiCheckEnd.getDate() + 5); // Check for 5 days
multiCheckEnd.setHours(18, 0, 0, 0);

checkAvailability(multiCheckStart, multiCheckEnd, CarType.suv);

// Reserve three overlapping periods
tryReserve(CarType.suv, multiStart, 3); // example: Oct 11 09:00 to Oct 14 09:00
checkAvailability(multiCheckStart, multiCheckEnd, CarType.suv); // Should be 4

const secondOverlap = new Date(multiStart);
secondOverlap.setDate(secondOverlap.getDate() + 1);
secondOverlap.setHours(10, 0, 0, 0);
tryReserve(CarType.suv, secondOverlap, 2); // example: Oct 12 10:00 to Oct 14 10:00
checkAvailability(multiCheckStart, multiCheckEnd, CarType.suv); // Should be 3

const thirdOverlap = new Date(multiStart);
thirdOverlap.setDate(thirdOverlap.getDate() + 3);
thirdOverlap.setHours(11, 0, 0, 0);
tryReserve(CarType.suv, thirdOverlap, 2); // example: Oct 14 11:00 to Oct 16 11:00
// The third reservation does not overlap with the first two, but does overlap with the last check period
checkAvailability(
  thirdOverlap,
  new Date(thirdOverlap.getTime() + twoDaysMilis),
  CarType.suv,
); 
checkAvailability(multiCheckStart, multiCheckEnd, CarType.suv); // Should be 2
