import { CarType } from "./models/CarType";
import { Fleet } from "./models/Fleet";
import { ReservationRepository } from "./repositories/ReservationRepository";
import { ReservationService } from "./services/ReservationService";

import express from "express";
const app = express();
app.use(express.json());

const fleet = Fleet.getInstance();
const reservationRepository = new ReservationRepository();
const reservationService = new ReservationService(fleet, reservationRepository);

fleet.setLimit(CarType.sedan, 1);
fleet.setLimit(CarType.suv, 5);
fleet.setLimit(CarType.van, 10);

function parseCarType(value: unknown): CarType | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  return (Object.values(CarType) as string[]).includes(value)
    ? (value as CarType)
    : undefined;
}

app.post("/reserve", (req: any, res: any) => {
  const carType = parseCarType(req.body?.carType);
  if (!carType) {
    return res.status(400).json({ error: "Invalid carType" });
  }

  try {
    const id = reservationService.reserve(
      carType,
      new Date(req.body?.startDate),
      Number(req.body?.durationDays),
    );
    return res.status(201).json({ id });
  } catch (error: unknown) {
    return res.status(400).json({ error: (error as Error).message });
  }
});

app.post("/cancel", (req: any, res: any) => {
  const reservationId = req.body?.reservationId;

  if (typeof reservationId !== "string" || reservationId.trim() === "") {
    return res.status(400).json({ error: "Invalid reservationId" });
  }

  try {
    reservationService.cancel(reservationId);
    return res.status(200).json({ success: true });
  } catch (error: unknown) {
    return res.status(400).json({ error: (error as Error).message });
  }
});

app.get("/checkAvailability", (req: any, res: any) => {
  const carType = parseCarType(req.query?.carType);
  const startDate = req.query?.startDate;
  const endDate = req.query?.endDate;

  if (
    !carType ||
    typeof startDate !== "string" ||
    typeof endDate !== "string"
  ) {
    return res.status(400).json({ error: "Invalid search query parameters" });
  }

  try {
    const availableCars = reservationService.getAvailableCount(
      new Date(startDate),
      new Date(endDate),
      carType,
    );
    return res.status(200).json({ availableCars });
  } catch (error: unknown) {
    return res.status(400).json({ error: (error as Error).message });
  }
});

app.get("/reservations", (req: any, res: any) => {
  return res.status(200).json(reservationRepository.reservations);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
