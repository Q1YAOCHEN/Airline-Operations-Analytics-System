import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const employeeId = decodeURIComponent(id);
    if (!employeeId) {
      return NextResponse.json(
        { error: "Employee identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const dependencyCheck = await pool
      .request()
      .input("EmployeeID", sql.VarChar(10), employeeId)
      .query(
        "SELECT COUNT(*) AS count FROM Flight WHERE CrewLeadID = @EmployeeID"
      );

    if (dependencyCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Cannot delete employee assigned to flights" },
        { status: 400 }
      );
    }

    const deleteResult = await pool
      .request()
      .input("EmployeeID", sql.VarChar(10), employeeId)
      .query("DELETE FROM Employee WHERE EmployeeID = @EmployeeID");

    if (deleteResult.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Employee deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete employee" },
      { status: 500 }
    );
  }
}
