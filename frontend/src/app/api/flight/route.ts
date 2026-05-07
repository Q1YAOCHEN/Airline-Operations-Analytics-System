import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT TOP 100 * FROM Flight ORDER BY DepartureTime DESC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch flights" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      FlightID,
      AircraftID,
      DepartureAirportID,
      ArrivalAirportID,
      DepartureTime,
      ArrivalTime,
      Status,
      Gate,
      CrewLeadID,
    } = body;

    if (
      !FlightID ||
      !AircraftID ||
      !DepartureAirportID ||
      !ArrivalAirportID ||
      !DepartureTime ||
      !ArrivalTime ||
      !Status ||
      !Gate ||
      !CrewLeadID
    ) {
      return NextResponse.json(
        { error: "All flight fields are required" },
        { status: 400 }
      );
    }

    if (DepartureAirportID === ArrivalAirportID) {
      return NextResponse.json(
        { error: "Departure and arrival airports must be different" },
        { status: 400 }
      );
    }

    const departureDate = new Date(DepartureTime);
    const arrivalDate = new Date(ArrivalTime);
    if (
      Number.isNaN(departureDate.getTime()) ||
      Number.isNaN(arrivalDate.getTime())
    ) {
      return NextResponse.json({ error: "Invalid flight times" }, { status: 400 });
    }

    if (arrivalDate <= departureDate) {
      return NextResponse.json(
        { error: "Arrival time must be after departure time" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const [aircraft, departureAirport, arrivalAirport, crewLead, flightIdCheck] =
      await Promise.all([
        pool
          .request()
          .input("AircraftID", sql.Char(5), AircraftID)
          .query("SELECT COUNT(*) AS count FROM Aircraft WHERE AircraftID = @AircraftID"),
        pool
          .request()
          .input("AirportID", sql.Char(5), DepartureAirportID)
          .query("SELECT COUNT(*) AS count FROM Airport WHERE AirportID = @AirportID"),
        pool
          .request()
          .input("AirportID", sql.Char(5), ArrivalAirportID)
          .query("SELECT COUNT(*) AS count FROM Airport WHERE AirportID = @AirportID"),
        pool
          .request()
          .input("EmployeeID", sql.VarChar(10), CrewLeadID)
          .query("SELECT COUNT(*) AS count FROM Employee WHERE EmployeeID = @EmployeeID"),
        pool
          .request()
          .input("FlightID", sql.VarChar(10), FlightID)
          .query("SELECT COUNT(*) AS count FROM Flight WHERE FlightID = @FlightID"),
      ]);

    if (flightIdCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Flight ID already exists" },
        { status: 400 }
      );
    }

    if (aircraft.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Aircraft does not exist" },
        { status: 400 }
      );
    }

    if (departureAirport.recordset[0]?.count === 0 || arrivalAirport.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Both airports must exist" },
        { status: 400 }
      );
    }

    if (crewLead.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Crew lead does not exist" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("FlightID", sql.VarChar(10), FlightID)
      .input("AircraftID", sql.Char(5), AircraftID)
      .input("DepartureAirportID", sql.Char(5), DepartureAirportID)
      .input("ArrivalAirportID", sql.Char(5), ArrivalAirportID)
      .input("DepartureTime", sql.DateTime, departureDate)
      .input("ArrivalTime", sql.DateTime, arrivalDate)
      .input("Status", sql.VarChar(30), Status)
      .input("Gate", sql.VarChar(10), Gate)
      .input("CrewLeadID", sql.VarChar(10), CrewLeadID)
      .query(`
        INSERT INTO Flight (
          FlightID,
          AircraftID,
          DepartureAirportID,
          ArrivalAirportID,
          DepartureTime,
          ArrivalTime,
          Status,
          Gate,
          CrewLeadID
        )
        VALUES (
          @FlightID,
          @AircraftID,
          @DepartureAirportID,
          @ArrivalAirportID,
          @DepartureTime,
          @ArrivalTime,
          @Status,
          @Gate,
          @CrewLeadID
        )
      `);

    return NextResponse.json(
      { message: "Flight created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create flight" },
      { status: 500 }
    );
  }
}
