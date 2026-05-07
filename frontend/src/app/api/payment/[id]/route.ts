import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

const DEPENDENT_TABLES = [
  { table: "CreditCardPayment", column: "PaymentID" },
  { table: "WalletPayment", column: "PaymentID" },
  { table: "BankTransferPayment", column: "PaymentID" },
];

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const paymentId = Number(id);

    if (!id || Number.isNaN(paymentId)) {
      return NextResponse.json(
        { error: "A numeric payment identifier is required" },
        { status: 400 }
      );
    }

    const pool = await getConnection();

    const paymentExists = await pool
      .request()
      .input("PaymentID", sql.Int, paymentId)
      .query("SELECT COUNT(*) AS count FROM Payment WHERE PaymentID = @PaymentID");

    if (paymentExists.recordset[0]?.count === 0) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    for (const dep of DEPENDENT_TABLES) {
      const dependency = await pool
        .request()
        .input("PaymentID", sql.Int, paymentId)
        .query(
          `SELECT COUNT(*) AS count FROM ${dep.table} WHERE ${dep.column} = @PaymentID`
        );

      if (dependency.recordset[0]?.count > 0) {
        return NextResponse.json(
          { error: `Cannot delete payment with related ${dep.table} records` },
          { status: 400 }
        );
      }
    }

    await pool
      .request()
      .input("PaymentID", sql.Int, paymentId)
      .query("DELETE FROM Payment WHERE PaymentID = @PaymentID");

    return NextResponse.json({ message: "Payment deleted successfully" });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to delete payment" },
      { status: 500 }
    );
  }
}
