import sql from "mssql";

if (!process.env.DB_SERVER) {
  throw new Error("DB_SERVER is not set. Please add it to your .env.local file.");
}
if (!process.env.DB_DATABASE) {
  throw new Error("DB_DATABASE is not set. Please add it to your .env.local file.");
}
if (!process.env.DB_USER) {
  throw new Error("DB_USER is not set. Please add it to your .env.local file.");
}
if (!process.env.DB_PASSWORD) {
  throw new Error("DB_PASSWORD is not set. Please add it to your .env.local file.");
}

const parseServerAndPort = (rawServer: string) => {
  if (!rawServer.includes(":")) {
    return { server: rawServer, port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined };
  }

  const [hostPart, portPart] = rawServer.split(":");
  const parsedPort = Number(portPart);
  return {
    server: hostPart,
    port: Number.isNaN(parsedPort) ? undefined : parsedPort,
  };
};

const { server, port } = parseServerAndPort(process.env.DB_SERVER);

const config: sql.config = {
  server,
  port,
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: process.env.DB_ENCRYPT === "true",
    trustServerCertificate: true,
    enableArithAbort: true,
  },
};

let pool: sql.ConnectionPool | undefined;

export async function getConnection() {
  if (!pool) {
    try {
      pool = await sql.connect(config);
      console.log('Database connected successfully');
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }
  return pool;
}
