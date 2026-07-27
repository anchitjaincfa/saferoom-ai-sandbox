import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    product: "SafeRoom",
    commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "development",
  });
}
