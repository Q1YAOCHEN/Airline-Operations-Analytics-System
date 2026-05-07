import { NextResponse } from "next/server";
import { getConnection } from "@/lib/db";
import sql from "mssql";

const PAYMENT_METHODS = ["CreditCard", "Wallet", "BankTransfer"] as const;
const PAYMENT_STATUSES = ["Pending", "Completed", "Failed"] as const;
const CARD_TYPES = ["Visa", "MasterCard", "Amex"] as const;

export async function GET() {
  try {
    const pool = await getConnection();
    const result = await pool
      .request()
      .query(
        `SELECT TOP 200
           PaymentID,
           Amount,
           PaymentDate,
           PaymentMethod,
           TransactionStatus,
           ReservationID
         FROM Payment
         ORDER BY PaymentID DESC`
      );

    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payments" },
      { status: 500 }
    );
  }
}

interface PaymentPayload {
  Amount?: number | string;
  PaymentDate?: string;
  PaymentMethod?: string;
  TransactionStatus?: string;
  ReservationID?: string;
  CardNumber?: string;
  CardType?: string;
  ExpiryDate?: string;
  WalletProvider?: string;
  WalletID?: string;
  BankName?: string;
  ReferenceNo?: string;
}

export async function POST(request: Request) {
  try {
    const body: PaymentPayload = await request.json();
    const {
      Amount,
      PaymentDate,
      PaymentMethod,
      TransactionStatus,
      ReservationID,
      CardNumber: CardNumberRaw,
      CardType,
      ExpiryDate,
      WalletProvider,
      WalletID,
      BankName,
      ReferenceNo,
    } = body;

    const CardNumber =
      typeof CardNumberRaw === "string" ? CardNumberRaw.replace(/\s+/g, "") : undefined;

    if (Amount == null || Amount === "") {
      return NextResponse.json({ error: "Amount is required" }, { status: 400 });
    }

    const amountValue = Number(Amount);
    if (Number.isNaN(amountValue) || amountValue <= 0) {
      return NextResponse.json(
        { error: "Amount must be a positive number" },
        { status: 400 }
      );
    }

    if (!PaymentMethod || !PAYMENT_METHODS.includes(PaymentMethod as any)) {
      return NextResponse.json(
        { error: "Payment method must be CreditCard, Wallet, or BankTransfer" },
        { status: 400 }
      );
    }

    if (!TransactionStatus || !PAYMENT_STATUSES.includes(TransactionStatus as any)) {
      return NextResponse.json(
        { error: "Transaction status must be Pending, Completed, or Failed" },
        { status: 400 }
      );
    }

    if (!ReservationID) {
      return NextResponse.json(
        { error: "Reservation ID is required" },
        { status: 400 }
      );
    }

    const paymentDateValue = PaymentDate ? new Date(PaymentDate) : null;
    if (paymentDateValue && Number.isNaN(paymentDateValue.getTime())) {
      return NextResponse.json({ error: "Invalid payment date" }, { status: 400 });
    }

    const pool = await getConnection();

    const reservationExists = await pool
      .request()
      .input("ReservationID", sql.VarChar(20), ReservationID)
      .query(
        "SELECT COUNT(*) AS count FROM Reservation WHERE ReservationID = @ReservationID"
      );

    if (reservationExists.recordset[0]?.count === 0) {
      return NextResponse.json(
        { error: "Reservation does not exist" },
        { status: 400 }
      );
    }

    const transaction = new sql.Transaction(pool);

    await transaction.begin();

    try {
      const paymentRequest = new sql.Request(transaction)
        .input("Amount", sql.Decimal(10, 2), amountValue)
        .input("PaymentMethod", sql.VarChar(20), PaymentMethod)
        .input("TransactionStatus", sql.VarChar(20), TransactionStatus)
        .input("ReservationID", sql.VarChar(20), ReservationID);

      const columns = ["Amount", "PaymentMethod", "TransactionStatus", "ReservationID"];
      const values = ["@Amount", "@PaymentMethod", "@TransactionStatus", "@ReservationID"];

      if (paymentDateValue) {
        paymentRequest.input("PaymentDate", sql.DateTime, paymentDateValue);
        columns.push("PaymentDate");
        values.push("@PaymentDate");
      }

      const insertResult = await paymentRequest.query(
        `INSERT INTO Payment (${columns.join(", ")})
         OUTPUT INSERTED.PaymentID
         VALUES (${values.join(", ")})`
      );

      const paymentId: number | undefined = insertResult.recordset[0]?.PaymentID;
      if (!paymentId) {
        throw new Error("Failed to determine new payment identifier");
      }

      if (PaymentMethod === "CreditCard") {
        if (!CardNumber || CardNumber.length !== 16) {
          throw new Error("Card number must be 16 digits");
        }
        if (!CardType || !CARD_TYPES.includes(CardType as any)) {
          throw new Error("Card type must be Visa, MasterCard, or Amex");
        }
        if (!ExpiryDate) {
          throw new Error("Expiry date is required for credit card payments");
        }
        const expiry = new Date(ExpiryDate);
        if (Number.isNaN(expiry.getTime())) {
          throw new Error("Invalid expiry date");
        }

        await new sql.Request(transaction)
          .input("PaymentID", sql.Int, paymentId)
          .input("CardNumber", sql.Char(16), CardNumber)
          .input("CardType", sql.VarChar(20), CardType)
          .input("ExpiryDate", sql.Date, expiry)
          .query(
            `INSERT INTO CreditCardPayment (PaymentID, CardNumber, CardType, ExpiryDate)
             VALUES (@PaymentID, @CardNumber, @CardType, @ExpiryDate)`
          );
      } else if (PaymentMethod === "Wallet") {
        if (!WalletProvider || !WalletID) {
          throw new Error("Wallet provider and wallet ID are required for wallet payments");
        }

        await new sql.Request(transaction)
          .input("PaymentID", sql.Int, paymentId)
          .input("WalletProvider", sql.VarChar(30), WalletProvider)
          .input("WalletID", sql.VarChar(30), WalletID)
          .query(
            `INSERT INTO WalletPayment (PaymentID, WalletProvider, WalletID)
             VALUES (@PaymentID, @WalletProvider, @WalletID)`
          );
      } else if (PaymentMethod === "BankTransfer") {
        if (!BankName || !ReferenceNo) {
          throw new Error("Bank name and reference number are required for bank transfers");
        }

        await new sql.Request(transaction)
          .input("PaymentID", sql.Int, paymentId)
          .input("BankName", sql.VarChar(50), BankName)
          .input("ReferenceNo", sql.VarChar(30), ReferenceNo)
          .query(
            `INSERT INTO BankTransferPayment (PaymentID, BankName, ReferenceNo)
             VALUES (@PaymentID, @BankName, @ReferenceNo)`
          );
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      if (error instanceof Error && error.message) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      throw error;
    }

    return NextResponse.json(
      { message: "Payment created successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}
