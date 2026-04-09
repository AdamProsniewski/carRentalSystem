# Car Rental System

A simulated car rental system implemented in TypeScript using object-oriented principles.

I also added a small simplified express api server in order to make the presentation of the reservation behaviour easier

## Requirements

- Allow reservation of cars (Sedan, SUV, Van) for specific dates and durations
- Limited number of cars per type
- Unit tests to validate functionality

## Getting Started

Install dependencies:

```bash
npm install
```

Run tests:

```bash
npm test
```

Run a premade simulation of usage:

```bash
npm start
```

Run the API server:

```bash
npm run serve
```

## Project Structure

- `src/models/`: Data models (CarType, Fleet, Reservation)
- `src/repositories/`: Data access layer
- `src/services/`: Business logic
- `tests/`: Unit tests

## API Endpoints

- `POST /reserve`: Reserve a car. Body: `{carType, startDate, durationDays}`. Returns `{id}` on success or 400 error.
- `POST /cancel`: Cancel a reservation. Body: `{reservationId}`. Returns `{success: true}` on success or 400 error.
- `GET /search`: Check available cars. Query: `?carType&startDate&endDate`. Returns `{availableCars}` or 400 error.
- `GET /reservations`: Get all reservations. Returns array of reservations.
