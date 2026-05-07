import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const airportId = decodeURIComponent(id);
    if (!airportId) {
      return NextResponse.json(
        { error: "Airport identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const dependencyCheck = await pool
      .request()
      .input("AirportID", sql.Char(5), airportId)
      .query(`
        SELECT COUNT(*) AS count
        FROM Flight
        WHERE DepartureAirportID = @AirportID OR ArrivalAirportID = @AirportID
      `);

    if (dependencyCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete airport with scheduled flights" },
        { status: 400 }
      );
    }

    const deleteResult = await pool
      .request()
      .input("AirportID", sql.Char(5), airportId)
      .query("DELETE FROM Airport WHERE AirportID = @AirportID");

    if (deleteResult.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Airport not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Airport deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete airport" },
      { status: 500 }
    );
  }
}
