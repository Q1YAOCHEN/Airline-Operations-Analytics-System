import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const flightId = decodeURIComponent(id);
    if (!flightId) {
      return NextResponse.json(
        { error: "Flight identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const reservationCheck = await pool
      .request()
      .input("FlightID", sql.VarChar(10), flightId)
      .query(
        "SELECT COUNT(*) AS count FROM Reservation WHERE FlightID = @FlightID"
      );

    if (reservationCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete flight with existing reservations" },
        { status: 400 }
      );
    }

    const deleteResult = await pool
      .request()
      .input("FlightID", sql.VarChar(10), flightId)
      .query("DELETE FROM Flight WHERE FlightID = @FlightID");

    if (deleteResult.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Flight not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Flight deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete flight" },
      { status: 500 }
    );
  }
}
