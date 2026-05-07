import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT * FROM Aircraft ORDER BY AircraftID ASC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch aircraft" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { AircraftID, TailNumber, Model, Capacity, Status } = body;

    if (!AircraftID || !TailNumber || !Model || Capacity == null || !Status) {
      return NextResponse.json(
        { error: "All aircraft fields are required" },
        { status: 400 }
      );
    }

    const capacityValue = Number(Capacity);
    if (Number.isNaN(capacityValue) || capacityValue <= 0) {
      return NextResponse.json(
        { error: "Capacity must be a positive number" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const duplicateCheck = await pool
      .request()
      .input("AircraftID", sql.Char(5), AircraftID)
      .input("TailNumber", sql.VarChar(10), TailNumber)
      .query(
        `SELECT 
          SUM(CASE WHEN AircraftID = @AircraftID THEN 1 ELSE 0 END) AS idCount,
          SUM(CASE WHEN TailNumber = @TailNumber THEN 1 ELSE 0 END) AS tailCount
        FROM Aircraft
        WHERE AircraftID = @AircraftID OR TailNumber = @TailNumber`
      );

    const counts = duplicateCheck.recordset[0];
    if (counts?.idCount > 0) {
      return NextResponse.json(
        { error: "Aircraft ID already exists" },
        { status: 400 }
      );
    }
    if (counts?.tailCount > 0) {
      return NextResponse.json(
        { error: "Tail number already exists" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("AircraftID", sql.Char(5), AircraftID)
      .input("TailNumber", sql.VarChar(10), TailNumber)
      .input("Model", sql.VarChar(100), Model)
      .input("Capacity", sql.Int, capacityValue)
      .input("Status", sql.VarChar(50), Status)
      .query(`
        INSERT INTO Aircraft (AircraftID, TailNumber, Model, Capacity, Status)
        VALUES (@AircraftID, @TailNumber, @Model, @Capacity, @Status)
      `);

    return NextResponse.json(
      { message: "Aircraft created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create aircraft" },
      { status: 500 }
    );
  }
}
