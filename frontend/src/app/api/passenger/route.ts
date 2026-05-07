import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT TOP 100 * FROM Passenger ORDER BY PassengerID DESC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch passengers" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { PassengerName, DateOfBirth, ContactInfo, PassportNumber } = body;

    if (!PassengerName || !DateOfBirth || !ContactInfo || !PassportNumber) {
      return NextResponse.json(
        { error: "All passenger fields are required" },
        { status: 400 }
      );
    }

    const dateOfBirth = new Date(DateOfBirth);
    if (Number.isNaN(dateOfBirth.getTime())) {
      return NextResponse.json({ error: "Invalid date of birth" }, { status: 400 });
    }

    const pool = await getConnection();

    const passportCheck = await pool
      .request()
      .input("PassportNumber", sql.VarChar(20), PassportNumber)
      .query(
        "SELECT COUNT(*) AS count FROM Passenger WHERE PassportNumber = @PassportNumber"
      );

    if (passportCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Passport number already exists" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("PassengerName", sql.VarChar(100), PassengerName)
      .input("DateOfBirth", sql.Date, dateOfBirth)
      .input("ContactInfo", sql.VarChar(100), ContactInfo)
      .input("PassportNumber", sql.VarChar(20), PassportNumber)
      .query(`
        INSERT INTO Passenger (PassengerName, DateOfBirth, ContactInfo, PassportNumber)
        VALUES (@PassengerName, @DateOfBirth, @ContactInfo, @PassportNumber)
      `);

    return NextResponse.json(
      { message: "Passenger created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create passenger" },
      { status: 500 }
    );
  }
}
