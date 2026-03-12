// import { type AccessToken, DefaultAzureCredential } from "@azure/identity";

// const credential = new DefaultAzureCredential();

// export async function getAccessToken(): Promise<AccessToken> {
//   const token = await credential.getToken(
//     "https://database.windows.net/.default",
//   );

//   if (!token) {
//     throw new Error("Failed to obtain Azure SQL access token");
//   }

//   return token;
// }

import {
  type AccessToken,
  DefaultAzureCredential,
  ManagedIdentityCredential,
} from "@azure/identity";

const isDefault = false;
const credentialDefault = new DefaultAzureCredential();

export async function getAccessToken(): Promise<AccessToken> {
  const credentialMSI = new ManagedIdentityCredential();
  const token = await (isDefault ? credentialDefault : credentialMSI).getToken(
    "https://database.windows.net/.default",
  );

  if (!token) {
    throw new Error("Failed to obtain Azure SQL access token");
  }

  return token;
}
