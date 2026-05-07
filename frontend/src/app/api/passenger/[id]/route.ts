import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const passengerId = decodeURIComponent(id);
    if (!passengerId) {
      return NextResponse.json(
        { error: "Passenger identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const reservationCheck = await pool
      .request()
      .input("PassengerID", sql.VarChar(20), passengerId)
      .query(
        "SELECT COUNT(*) AS count FROM Reservation WHERE PassengerID = @PassengerID"
      );

    if (reservationCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete passenger with existing reservations" },
        { status: 400 }
      );
    }

    const deleteResult = await pool
      .request()
      .input("PassengerID", sql.VarChar(20), passengerId)
      .query("DELETE FROM Passenger WHERE PassengerID = @PassengerID");

    if (deleteResult.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Passenger not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Passenger deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete passenger" },
      { status: 500 }
    );
  }
}
