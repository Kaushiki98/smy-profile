import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const target = `${process.env.API_INTERNAL_URL || "http://127.0.0.1:4000"}/api/v1/${path.join("/")}${request.nextUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete("host");
  // Uploads and other writes get longer than reads.
  const limitMs = request.method === "GET" || request.method === "HEAD" ? 30000 : 120000;
  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : Buffer.from(await request.arrayBuffer()),
      redirect: "manual",
      signal: AbortSignal.timeout(limitMs),
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return Response.json(
      {
        statusCode: timedOut ? 504 : 503,
        message: timedOut
          ? "The request took too long. Please try again."
          : "The service is not reachable right now. Please try again shortly.",
        error: timedOut ? "Gateway Timeout" : "Service Unavailable",
      },
      { status: timedOut ? 504 : 503 },
    );
  }
  const outgoing = new Headers();
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") outgoing.set(key, value);
  });
  for (const cookie of response.headers.getSetCookie()) outgoing.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, headers: outgoing });
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
