import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const aircraftId = decodeURIComponent(id);
    if (!aircraftId) {
      return NextResponse.json(
        { error: "Aircraft identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const dependencyCheck = await pool
      .request()
      .input("AircraftID", sql.Char(5), aircraftId)
      .query(
        "SELECT COUNT(*) AS count FROM Flight WHERE AircraftID = @AircraftID"
      );

    if (dependencyCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete aircraft assigned to flights" },
        { status: 400 }
      );
    }

    const deleteResult = await pool
      .request()
      .input("AircraftID", sql.Char(5), aircraftId)
      .query("DELETE FROM Aircraft WHERE AircraftID = @AircraftID");

    if (deleteResult.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Aircraft not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Aircraft deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete aircraft" },
      { status: 500 }
    );
  }
}
