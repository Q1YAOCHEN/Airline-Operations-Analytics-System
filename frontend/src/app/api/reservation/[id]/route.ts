import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const reservationId = decodeURIComponent(id);
    if (!reservationId) {
      return NextResponse.json(
        { error: "Reservation identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const reservationExists = await pool
      .request()
      .input("ReservationID", sql.VarChar(15), reservationId)
      .query(
        "SELECT COUNT(*) AS count FROM Reservation WHERE ReservationID = @ReservationID"
      );

    if (reservationExists.recordset[0]?.count === 0) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const dependencyCheck = await pool
      .request()
      .input("ReservationID", sql.VarChar(15), reservationId)
      .query(`
        DECLARE @dependentCount INT = 0;
        IF OBJECT_ID('dbo.BoardingPass', 'U') IS NOT NULL
        BEGIN
          EXEC sp_executesql
            N'SELECT @result = COUNT(*) FROM BoardingPass WHERE ReservationID = @ReservationID',
            N'@ReservationID VARCHAR(20), @result INT OUTPUT',
            @ReservationID = @ReservationID,
            @result = @dependentCount OUTPUT;
        END;
        SELECT @dependentCount AS count;
      `);

    if (dependencyCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete reservation with generated boarding passes" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("ReservationID", sql.VarChar(15), reservationId)
      .query("DELETE FROM Reservation WHERE ReservationID = @ReservationID");

    return NextResponse.json({ message: "Reservation deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete reservation" },
      { status: 500 }
    );
  }
}
