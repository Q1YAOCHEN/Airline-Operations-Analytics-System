import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT TOP 100 * FROM Reservation ORDER BY BookingDate DESC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reservations" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      ReservationID,
      PassengerID,
      FlightID,
      SeatNumber,
      BookingDate,
      Status,
      PaymentAmount,
    } = body;

    if (
      !ReservationID ||
      !PassengerID ||
      !FlightID ||
      !SeatNumber ||
      !BookingDate ||
      !Status ||
      PaymentAmount == null
    ) {
      return NextResponse.json(
        { error: "All reservation fields are required" },
        { status: 400 }
      );
    }

    const bookingDateValue = new Date(BookingDate);
    if (Number.isNaN(bookingDateValue.getTime())) {
      return NextResponse.json({ error: "Invalid booking date" }, { status: 400 });
    }

    const paymentValue = Number(PaymentAmount);
    if (Number.isNaN(paymentValue) || paymentValue < 0) {
      return NextResponse.json(
        { error: "Payment amount must be a positive number" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const [duplicateCheck, passengerExists, flightExists] = await Promise.all([
      pool
        .request()
        .input("ReservationID", sql.VarChar(15), ReservationID)
        .query(
          "SELECT COUNT(*) AS count FROM Reservation WHERE ReservationID = @ReservationID"
        ),
      pool
        .request()
        .input("PassengerID", sql.VarChar(20), PassengerID)
        .query(
          "SELECT COUNT(*) AS count FROM Passenger WHERE PassengerID = @PassengerID"
        ),
      pool
        .request()
        .input("FlightID", sql.VarChar(10), FlightID)
        .query("SELECT COUNT(*) AS count FROM Flight WHERE FlightID = @FlightID"),
    ]);

    if (duplicateCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Reservation ID already exists" },
        { status: 400 }
      );
    }

    if (passengerExists.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Passenger does not exist" },
        { status: 400 }
      );
    }

    if (flightExists.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Flight does not exist" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("ReservationID", sql.VarChar(15), ReservationID)
      .input("PassengerID", sql.VarChar(20), PassengerID)
      .input("FlightID", sql.VarChar(10), FlightID)
      .input("SeatNumber", sql.VarChar(5), SeatNumber)
      .input("BookingDate", sql.Date, bookingDateValue)
      .input("Status", sql.VarChar(20), Status)
      .input("PaymentAmount", sql.Decimal(10, 2), paymentValue)
      .query(`
        INSERT INTO Reservation (
          ReservationID,
          PassengerID,
          FlightID,
          SeatNumber,
          BookingDate,
          Status,
          PaymentAmount
        )
        VALUES (
          @ReservationID,
          @PassengerID,
          @FlightID,
          @SeatNumber,
          @BookingDate,
          @Status,
          @PaymentAmount
        )
      `);

    return NextResponse.json(
      { message: "Reservation created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create reservation" },
      { status: 500 }
    );
  }
}
