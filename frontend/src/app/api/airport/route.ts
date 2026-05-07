import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT * FROM Airport ORDER BY Name ASC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch airports" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { AirportID, Name, City, Country, Code } = body;

    if (!AirportID || !Name || !City || !Country || !Code) {
      return NextResponse.json(
        { error: "All airport fields are required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const duplicateCheck = await pool
      .request()
      .input("AirportID", sql.Char(5), AirportID)
      .input("Code", sql.Char(3), Code)
      .query(
        `SELECT 
          SUM(CASE WHEN AirportID = @AirportID THEN 1 ELSE 0 END) AS idCount,
          SUM(CASE WHEN Code = @Code THEN 1 ELSE 0 END) AS codeCount
        FROM Airport
        WHERE AirportID = @AirportID OR Code = @Code`
      );

    const counts = duplicateCheck.recordset[0];
    if (counts?.idCount > 0) {
      return NextResponse.json(
        { error: "Airport ID already exists" },
        { status: 400 }
      );
    }
    if (counts?.codeCount > 0) {
      return NextResponse.json(
        { error: "Airport code already exists" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("AirportID", sql.Char(5), AirportID)
      .input("Name", sql.VarChar(100), Name)
      .input("City", sql.VarChar(100), City)
      .input("Country", sql.VarChar(100), Country)
      .input("Code", sql.Char(3), Code)
      .query(`
        INSERT INTO Airport (AirportID, Name, City, Country, Code)
        VALUES (@AirportID, @Name, @City, @Country, @Code)
      `);

    return NextResponse.json(
      { message: "Airport created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create airport" },
      { status: 500 }
    );
  }
}
