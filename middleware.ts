import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const legacyVitePaths = new Set(["/@vite/client", "/src/main.tsx"]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (legacyVitePaths.has(pathname)) {
    return new NextResponse(
      "if (typeof window !== 'undefined') { const hasNext = !!document.getElementById('__next'); const hasLegacyRoot = !!document.getElementById('root'); if (!hasNext && hasLegacyRoot) { window.location.replace('/'); } } export {};",
      {
      status: 200,
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store",
      },
      }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/@vite/client", "/src/main.tsx"],
};
