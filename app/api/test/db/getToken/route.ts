import { getAccessToken } from "@/utils/azure-identity";
export async function GET() {
  try {
    const tokenResponse = await getAccessToken();
    const token = tokenResponse.token;

    return Response.json({ success: true, accessToken: token });
  } catch (error: unknown) {
    return Response.json({ success: false, error: error }, { status: 500 });
  }
}
