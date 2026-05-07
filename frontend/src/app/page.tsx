"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type MessageType = "success" | "error" | "";
type FieldType =
  | "text"
  | "email"
  | "date"
  | "number"
  | "datetime-local"
  | "select";

interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  pattern?: string;
  maxLength?: number;
  transform?: (value: string) => string;
  options?: ReadonlyArray<{ label: string; value: string }>;
  step?: string;
  visible?: (formData: Record<string, string>) => boolean;
}

const entityConfig = {
  passenger: {
    label: "Passengers",
    icon: "👤",
    idField: "PassengerID",
    fields: [
      {
        name: "PassengerName",
        label: "Full Name",
        placeholder: "Full Name",
        type: "text",
        required: true,
      },
      {
        name: "DateOfBirth",
        label: "Date of Birth",
        type: "date",
        required: true,
      },
      {
        name: "ContactInfo",
        label: "Contact Email",
        placeholder: "passenger@email.com",
        type: "email",
        required: true,
      },
      {
        name: "PassportNumber",
        label: "Passport Number",
        placeholder: "US123456789",
        type: "text",
        pattern: "[A-Z]{2}[0-9]{9}",
        maxLength: 11,
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
    ],
  },
  airport: {
    label: "Airports",
    icon: "🛫",
    idField: "AirportID",
    fields: [
      {
        name: "AirportID",
        label: "Airport ID",
        placeholder: "APT11",
        type: "text",
        pattern: "APT[0-9]{2}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "Name",
        label: "Airport Name",
        placeholder: "Logan International Airport",
        type: "text",
        required: true,
      },
      {
        name: "City",
        label: "City",
        placeholder: "Boston",
        type: "text",
        required: true,
      },
      {
        name: "Country",
        label: "Country",
        placeholder: "United States",
        type: "text",
        required: true,
      },
      {
        name: "Code",
        label: "Airport Code",
        placeholder: "BOS",
        type: "text",
        pattern: "[A-Z]{3}",
        maxLength: 3,
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
    ],
  },
  aircraft: {
    label: "Aircraft",
    icon: "✈️",
    idField: "AircraftID",
    fields: [
      {
        name: "AircraftID",
        label: "Aircraft ID",
        placeholder: "AC101",
        type: "text",
        pattern: "AC[0-9]{3}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "TailNumber",
        label: "Tail Number",
        placeholder: "N12345",
        type: "text",
        pattern: "[A-Z0-9]{5,7}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "Model",
        label: "Aircraft Model",
        placeholder: "Boeing 737",
        type: "text",
        required: true,
      },
      {
        name: "Capacity",
        label: "Capacity",
        placeholder: "180",
        type: "number",
        required: true,
      },
      {
        name: "Status",
        label: "Status",
        placeholder: "Active / Maintenance",
        type: "text",
        required: true,
      },
    ],
  },
  employee: {
    label: "Employees",
    icon: "👨‍✈️",
    idField: "EmployeeID",
    fields: [
      {
        name: "EmployeeID",
        label: "Employee ID",
        placeholder: "EMP1001",
        type: "text",
        pattern: "EMP[0-9]{4}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "EmployeeName",
        label: "Full Name",
        placeholder: "Alex Captain",
        type: "text",
        required: true,
      },
      {
        name: "Role",
        label: "Role / Title",
        placeholder: "Pilot",
        type: "text",
        required: true,
      },
      {
        name: "Email",
        label: "Email",
        placeholder: "captain@bostonair.com",
        type: "email",
        required: true,
      },
      {
        name: "Phone",
        label: "Phone",
        placeholder: "+1 555 555 1234",
        type: "text",
        required: true,
      },
      {
        name: "HireDate",
        label: "Hire Date",
        type: "date",
        required: true,
      },
      {
        name: "BaseAirportID",
        label: "Base Airport ID",
        placeholder: "APT11",
        type: "text",
        pattern: "APT[0-9]{2}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
    ],
  },
  flight: {
    label: "Flights",
    icon: "🛩️",
    idField: "FlightID",
    fields: [
      {
        name: "FlightID",
        label: "Flight ID",
        placeholder: "FLT1001",
        type: "text",
        pattern: "FLT[0-9]{4}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "AircraftID",
        label: "Aircraft ID",
        placeholder: "AC101",
        type: "text",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "DepartureAirportID",
        label: "Departure Airport ID",
        placeholder: "APT11",
        type: "text",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "ArrivalAirportID",
        label: "Arrival Airport ID",
        placeholder: "APT02",
        type: "text",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "DepartureTime",
        label: "Departure Time",
        type: "datetime-local",
        required: true,
      },
      {
        name: "ArrivalTime",
        label: "Arrival Time",
        type: "datetime-local",
        required: true,
      },
      {
        name: "Status",
        label: "Flight Status",
        type: "select",
        options: [
          { label: "On Time", value: "On Time" },
          { label: "Boarding", value: "Boarding" },
          { label: "Delayed", value: "Delayed" },
          { label: "Cancelled", value: "Cancelled" },
        ],
        required: true,
      },
      {
        name: "Gate",
        label: "Gate",
        placeholder: "B12",
        type: "text",
        required: true,
      },
      {
        name: "CrewLeadID",
        label: "Crew Lead (Employee ID)",
        placeholder: "EMP1001",
        type: "text",
        pattern: "EMP[0-9]{4}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
    ],
  },
  reservation: {
    label: "Reservations",
    icon: "🎫",
    idField: "ReservationID",
    fields: [
      {
        name: "ReservationID",
        label: "Reservation ID",
        placeholder: "RSV10001",
        type: "text",
        pattern: "RSV[0-9]{5}",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "PassengerID",
        label: "Passenger ID",
        placeholder: "PAX101",
        type: "text",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "FlightID",
        label: "Flight ID",
        placeholder: "FLT1001",
        type: "text",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "SeatNumber",
        label: "Seat Number",
        placeholder: "12A",
        type: "text",
        pattern: "[0-9]{1,2}[A-F]",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "BookingDate",
        label: "Booking Date",
        type: "date",
        required: true,
      },
      {
        name: "Status",
        label: "Reservation Status",
        type: "select",
        options: [
          { label: "Confirmed", value: "Confirmed" },
          { label: "Pending", value: "Pending" },
          { label: "Cancelled", value: "Cancelled" },
        ],
        required: true,
      },
      {
        name: "PaymentAmount",
        label: "Payment Amount (USD)",
        placeholder: "250.00",
        type: "number",
        step: "0.01",
        required: true,
      },
    ],
  },
  payment: {
    label: "Payments",
    icon: "💳",
    idField: "PaymentID",
    fields: [
      {
        name: "Amount",
        label: "Amount (USD)",
        placeholder: "250.00",
        type: "number",
        step: "0.01",
        required: true,
      },
      {
        name: "PaymentDate",
        label: "Payment Date (optional)",
        type: "datetime-local",
      },
      {
        name: "PaymentMethod",
        label: "Payment Method",
        type: "select",
        required: true,
        options: [
          { label: "Credit Card", value: "CreditCard" },
          { label: "Wallet", value: "Wallet" },
          { label: "Bank Transfer", value: "BankTransfer" },
        ],
      },
      {
        name: "TransactionStatus",
        label: "Transaction Status",
        type: "select",
        required: true,
        options: [
          { label: "Pending", value: "Pending" },
          { label: "Completed", value: "Completed" },
          { label: "Failed", value: "Failed" },
        ],
      },
      {
        name: "ReservationID",
        label: "Reservation ID",
        placeholder: "BA-R5001",
        type: "text",
        pattern: "BA-R[0-9]+",
        required: true,
        transform: (value: string) => value.toUpperCase(),
      },
      {
        name: "CardNumber",
        label: "Card Number",
        placeholder: "16-digit card number",
        type: "text",
        required: true,
        pattern: "[0-9]{16}",
        visible: (form) => form.PaymentMethod === "CreditCard",
      },
      {
        name: "CardType",
        label: "Card Type",
        type: "select",
        required: true,
        options: [
          { label: "Visa", value: "Visa" },
          { label: "MasterCard", value: "MasterCard" },
          { label: "Amex", value: "Amex" },
        ],
        visible: (form) => form.PaymentMethod === "CreditCard",
      },
      {
        name: "ExpiryDate",
        label: "Expiry Date",
        type: "date",
        required: true,
        visible: (form) => form.PaymentMethod === "CreditCard",
      },
      {
        name: "WalletProvider",
        label: "Wallet Provider",
        placeholder: "Apple Pay",
        type: "text",
        required: true,
        visible: (form) => form.PaymentMethod === "Wallet",
      },
      {
        name: "WalletID",
        label: "Wallet Account ID",
        placeholder: "WAL12345",
        type: "text",
        required: true,
        visible: (form) => form.PaymentMethod === "Wallet",
      },
      {
        name: "BankName",
        label: "Bank Name",
        placeholder: "Bank of America",
        type: "text",
        required: true,
        visible: (form) => form.PaymentMethod === "BankTransfer",
      },
      {
        name: "ReferenceNo",
        label: "Reference Number",
        placeholder: "REF123456",
        type: "text",
        required: true,
        visible: (form) => form.PaymentMethod === "BankTransfer",
      },
    ],
  },
} satisfies Record<
  string,
  {
    label: string;
    icon: string;
    idField: string;
    fields: ReadonlyArray<FieldConfig>;
  }
>;

type EntityKey = keyof typeof entityConfig;

interface MessageState {
  text: string;
  type: MessageType;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<EntityKey>("passenger");
  const [records, setRecords] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [message, setMessage] = useState<MessageState>({ text: "", type: "" });
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const notificationRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showMessage = useCallback((text: string, type: Exclude<MessageType, "">) => {
    setMessage({ text, type });
    if (notificationRef.current) {
      clearTimeout(notificationRef.current);
    }
    notificationRef.current = setTimeout(() => {
      setMessage({ text: "", type: "" });
      notificationRef.current = null;
    }, 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (notificationRef.current) {
        clearTimeout(notificationRef.current);
      }
    };
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/${activeTab}`);
      if (!response.ok) {
        let errorMessage = "Failed to fetch records";
        try {
          const errorData = await response.json();
          if (errorData?.error) {
            errorMessage = errorData.error;
          } else if (errorData?.message) {
            errorMessage = errorData.message;
          }
        } catch {
          // ignore JSON parsing errors
        }
        showMessage(errorMessage, "error");
        setRecords([]);
        return;
      }
      const data = await response.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showMessage("Failed to fetch records", "error");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, showMessage]);

  useEffect(() => {
    setShowForm(false);
    setFormData({});
    fetchRecords();
  }, [activeTab, fetchRecords]);

  const handleInputChange = (field: FieldConfig, value: string) => {
    const nextValue = field.transform ? field.transform(value) : value;
    setFormData((prev) => ({ ...prev, [field.name]: nextValue }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entity = entityConfig[activeTab];
    const payload: Record<string, unknown> = {};

    entity.fields.forEach((field) => {
      const rawValue = formData[field.name] ?? "";
      if (field.type === "number" && rawValue !== "") {
        payload[field.name] = Number(rawValue);
      } else {
        payload[field.name] = rawValue;
      }
    });

    setSubmitting(true);
    try {
      const response = await fetch(`/api/${activeTab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        showMessage(error.error || "Failed to add record", "error");
        return;
      }

      showMessage("Record added successfully!", "success");
      setShowForm(false);
      setFormData({});
      fetchRecords();
    } catch (error) {
      console.error(error);
      showMessage("Error adding record", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      showMessage("Invalid record identifier", "error");
      return;
    }

    const confirmation = confirm(
      "Are you sure you want to delete this record? This action cannot be undone."
    );
    if (!confirmation) return;

    setProcessingId(id);
    try {
      const response = await fetch(`/api/${activeTab}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        showMessage(error.error || "Failed to delete record", "error");
        return;
      }

      showMessage("Record deleted successfully!", "success");
      fetchRecords();
    } catch (error) {
      console.error(error);
      showMessage("Error deleting record", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const decodeBufferValue = (value: unknown) => {
    if (
      value &&
      typeof value === "object" &&
      "type" in value &&
      "data" in value &&
      (value as { type: unknown }).type === "Buffer" &&
      Array.isArray((value as { data: unknown }).data)
    ) {
      try {
        const dataArray = Uint8Array.from(
          ((value as { data: number[] }).data as number[]) ?? []
        );
        return new TextDecoder().decode(dataArray);
      } catch {
        return `[Binary ${((value as { data: number[] }).data as number[]).length ?? 0} bytes]`;
      }
    }
    return null;
  };

  const formatCellValue = (value: unknown) => {
    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (value instanceof Date) {
      return new Date(value).toLocaleString();
    }

    if (typeof value === "string") {
      const parsed = Date.parse(value);
      if (!Number.isNaN(parsed) && value.includes("T")) {
        return new Date(parsed).toLocaleString();
      }
      return value;
    }

    const decodedBuffer = decodeBufferValue(value);
    if (decodedBuffer !== null) {
      return decodedBuffer;
    }

    if (typeof value === "object") {
      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }
    }

    return value as string;
  };

  const activeEntity = entityConfig[activeTab];
  const columns = records.length > 0 ? Object.keys(records[0]) : [];

  const toggleForm = () => {
    if (showForm) {
      setShowForm(false);
      setFormData({});
      return;
    }
    const defaults = activeEntity.fields.reduce<Record<string, string>>(
      (acc, field) => {
        acc[field.name] = "";
        return acc;
      },
      {}
    );
    setFormData(defaults);
    setShowForm(true);
  };

  const renderField = (field: FieldConfig) => {
    const shouldRender = field.visible ? field.visible(formData) : true;
    if (!shouldRender) {
      return null;
    }

    const value = formData[field.name] ?? "";
    const baseClasses =
      "w-full rounded-2xl border border-white/15 bg-slate-950/50 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-400 shadow-inner shadow-black/20 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20";
    const isRequired = field.required ?? false;

    if (field.type === "select" && field.options) {
      return (
        <div key={field.name} className="flex flex-col gap-2">
          <label htmlFor={field.name} className="text-sm font-medium text-slate-200">
            {field.label}
          </label>
          <select
            id={field.name}
            className={baseClasses}
            value={value}
            onChange={(event) => handleInputChange(field, event.target.value)}
            required={isRequired}
          >
            <option value="">Select {field.label}</option>
            {field.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div key={field.name} className="flex flex-col gap-2">
        <label htmlFor={field.name} className="text-sm font-medium text-slate-200">
          {field.label}
        </label>
        <input
          id={field.name}
          type={field.type}
          placeholder={field.placeholder}
        value={value}
        onChange={(event) => handleInputChange(field, event.target.value)}
        required={isRequired}
        pattern={field.pattern}
        maxLength={field.maxLength}
        step={field.step ?? (field.type === "datetime-local" ? "1" : undefined)}
        className={baseClasses}
      />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 px-4 py-16 shadow-2xl">
        <div className="absolute inset-y-0 right-[-120px] hidden w-[420px] rounded-full bg-blue-500/20 blur-3xl lg:block" />
        <div className="absolute inset-y-0 left-[-160px] hidden w-[380px] rounded-full bg-purple-500/20 blur-3xl lg:block" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.4em] text-blue-200">BostonAir</p>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Operations Control Center
            </h1>
            
          </div>
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
            {[
              { label: "Modules", value: Object.keys(entityConfig).length },
              { label: "Active View", value: entityConfig[activeTab].label },
              { label: "Records", value: records.length },
              { label: "Status", value: loading ? "Syncing…" : "Live" },
            ].map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="text-xs uppercase tracking-wide text-blue-100/70">{metric.label}</p>
                <p className="text-lg font-semibold text-white">{metric.value}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-10 max-w-6xl px-4 pb-16">
        <section className="mb-8 rounded-2xl border border-white/5 bg-slate-900/70 p-2 shadow-2xl backdrop-blur sm:flex sm:flex-wrap">
          {(Object.keys(entityConfig) as EntityKey[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`group flex w-full flex-1 items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition sm:w-auto ${
                activeTab === tab
                  ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-900/40"
                  : "text-slate-400 hover:bg-white/5"
              }`}
            >
              <span
                className={`mr-2 text-lg ${
                  activeTab === tab ? "drop-shadow" : "text-slate-300"
                }`}
              >
                {entityConfig[tab].icon}
              </span>
              {entityConfig[tab].label}
            </button>
          ))}
        </section>

        {message.text && (
          <div
            className={`mb-8 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
              message.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                : "border-rose-500/40 bg-rose-500/10 text-rose-100"
            }`}
          >
            <span className="text-base">{message.type === "success" ? "✅" : "⚠️"}</span>
            {message.text}
          </div>
        )}

        <section className="rounded-3xl border border-white/5 bg-slate-900/70 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-6 py-6">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Active Module</p>
              <h2 className="text-2xl font-semibold text-white">Manage {activeEntity.label}</h2>
            </div>
            <button
              onClick={toggleForm}
              className={`rounded-full px-6 py-2 text-sm font-semibold text-white shadow-lg transition ${
                showForm
                  ? "bg-slate-600/80 hover:bg-slate-500"
                  : "bg-gradient-to-r from-cyan-400 to-blue-500 hover:shadow-blue-500/40"
              }`}
            >
              {showForm ? "Cancel" : "Add New"}
            </button>
          </div>

          {showForm && (
            <div className="border-b border-white/5 bg-slate-900/40 px-6 py-8">
              <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
                {activeEntity.fields.map((field) => renderField(field))}
                <div className="flex items-center justify-end gap-3 md:col-span-2">
                  <button
                    type="button"
                    onClick={toggleForm}
                    className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 px-6 py-2 text-sm font-semibold text-slate-900 transition hover:shadow-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? "Processing..." : "Submit"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-10 text-center text-slate-300">Loading records...</div>
            ) : records.length === 0 ? (
              <div className="p-10 text-center text-slate-400">No records found.</div>
            ) : (
              <table className="w-full min-w-[640px] text-sm text-slate-100">
                <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    {columns.map((column) => (
                      <th key={column} className="px-6 py-4 text-left font-semibold">
                        {column}
                      </th>
                    ))}
                    <th className="px-6 py-4 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {records.map((record, index) => {
                    const idValue = record[activeEntity.idField];
                    const identifier =
                      typeof idValue === "string"
                        ? idValue
                        : idValue != null
                        ? String(idValue)
                        : "";
                    const rowKey = identifier || `${activeEntity.idField}-${index}`;

                    return (
                      <tr key={rowKey} className="hover:bg-white/5">
                        {columns.map((column) => (
                          <td key={`${rowKey}-${column}`} className="px-6 py-4 text-slate-100/90">
                            {formatCellValue(record[column])}
                          </td>
                        ))}
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDelete(identifier)}
                            disabled={!identifier || processingId === identifier}
                            className="text-sm font-semibold text-rose-400 hover:text-rose-300 disabled:cursor-not-allowed disabled:text-slate-500"
                          >
                            {processingId === identifier ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
