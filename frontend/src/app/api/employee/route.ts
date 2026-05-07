import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query("SELECT * FROM Employee ORDER BY HireDate DESC");

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      EmployeeID,
      EmployeeName,
      Role,
      Email,
      Phone,
      HireDate,
      BaseAirportID,
    } = body;

    if (
      !EmployeeID ||
      !EmployeeName ||
      !Role ||
      !Email ||
      !Phone ||
      !HireDate ||
      !BaseAirportID
    ) {
      return NextResponse.json(
        { error: "All employee fields are required" },
        { status: 400 }
      );
    }

    const hireDateValue = new Date(HireDate);
    if (Number.isNaN(hireDateValue.getTime())) {
      return NextResponse.json({ error: "Invalid hire date" }, { status: 400 });
    }

    const pool = await getConnection();

    const airportExists = await pool
      .request()
      .input("AirportID", sql.Char(5), BaseAirportID)
      .query("SELECT COUNT(*) AS count FROM Airport WHERE AirportID = @AirportID");

    if (airportExists.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Base airport does not exist" },
        { status: 400 }
      );
    }

    const duplicateCheck = await pool
      .request()
      .input("EmployeeID", sql.VarChar(10), EmployeeID)
      .query(
        "SELECT COUNT(*) AS count FROM Employee WHERE EmployeeID = @EmployeeID"
      );

    if (duplicateCheck.recordset[0]?.count > 0) {
      return NextResponse.json(
        { error: "Employee ID already exists" },
        { status: 400 }
      );
    }

    await pool
      .request()
      .input("EmployeeID", sql.VarChar(10), EmployeeID)
      .input("EmployeeName", sql.VarChar(100), EmployeeName)
      .input("Role", sql.VarChar(50), Role)
      .input("Email", sql.VarChar(100), Email)
      .input("Phone", sql.VarChar(50), Phone)
      .input("HireDate", sql.Date, hireDateValue)
      .input("BaseAirportID", sql.Char(5), BaseAirportID)
      .query(`
        INSERT INTO Employee (EmployeeID, EmployeeName, Role, Email, Phone, HireDate, BaseAirportID)
        VALUES (@EmployeeID, @EmployeeName, @Role, @Email, @Phone, @HireDate, @BaseAirportID)
      `);

    return NextResponse.json(
      { message: "Employee created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create employee" },
      { status: 500 }
    );
  }
}
