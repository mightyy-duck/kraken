// app/api/heavy-task/route.ts
import { NextRequest, NextResponse } from "next/server";

import { heavyDatabaseTask } from "./heavyLoad";

export async function GET(req: NextRequest) {
  try {
    // Pass the signal directly from the Request object
    const result = await heavyDatabaseTask(req.signal);

    return NextResponse.json(result);
  } catch (error: any) {
    if (error.name === "AbortError") {
      // Logic for when the connection is lost/cancelled
      console.log(
        "⚠️ API Route caught cancellation. No response sent to client.",
      );

      return new NextResponse(null, { status: 499 }); // Client Closed Request
    }

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// export async function POST(req: NextRequest) {
//     const { signal } = req;

//     try {
//         // Pass the signal to your database or fetch calls
//         // Example: Prisma, Mongoose, and fetch all support AbortSignal
//         const result = await heavyDatabaseTask(signal);

//         // For manual long-running loops:
//         for (let i = 0; i < 100; i++) {
//             if (signal.aborted) {
//                 console.log("🛑 Client disconnected! Stopping process...");
//                 // Perform cleanup here
//                 return new NextResponse("Cancelled", { status: 499 });
//             }

//             await doAtomicWork();
//         }

//         return NextResponse.json({ success: true });
//     } catch (err) {
//         if (err.name === 'AbortError') {
//             console.log("Cleaned up successfully 🛠️");
//         }
//     }
// }
