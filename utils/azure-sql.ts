import sql from "mssql";

import { getAccessToken } from "./azure-identity";
let pool: sql.ConnectionPool | null = null;

export async function getSqlPool() {
  if (!pool) {
    // const accessToken = process.env.HARDTOKEN!;
    const accessToken =
      process.env.NODE_ENV === "development"
        ? process.env.HARDTOKEN!
        : (await getAccessToken()).token;

    console.log({
      env: process.env.NODE_ENV,
      accessToken: accessToken?.slice(
        accessToken.length - 10,
        accessToken.length,
      ),
      server: process.env.AZURE_SQL_SERVER!,
      database: process.env.AZURE_SQL_DATABASE!,
    });

    pool = new sql.ConnectionPool({
      server: process.env.AZURE_SQL_SERVER!,
      database: process.env.AZURE_SQL_DATABASE!,
      authentication: {
        type: "azure-active-directory-access-token",
        options: {
          token: accessToken,
        },
      },
      options: {
        encrypt: true,
        trustServerCertificate: false,
      },
    });

    await pool.connect();
  }

  return pool;
}
