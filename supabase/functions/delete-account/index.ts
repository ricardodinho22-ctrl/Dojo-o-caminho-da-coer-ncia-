// Supabase Edge Function: delete-account
// The function requires a valid Supabase JWT and uses the service key only server-side.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const ALLOWED_ORIGINS = new Set([
  "https://ricardodinho22-ctrl.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:4173",
  "http://127.0.0.1:4173"
]);

function corsHeaders(origin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");

  // CORS is not authentication: every destructive request still requires a valid JWT.
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse({ error: "Origin not allowed" }, 403, null);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(origin)
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, origin);
  }

  const authorization = req.headers.get("Authorization");
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    return jsonResponse({ error: "Unauthorized" }, 401, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!url || !anonKey || !serviceKey) {
    return jsonResponse({ error: "Server configuration missing" }, 500, origin);
  }

  try {
    const userClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const accessToken = authorization.replace(/^Bearer\s+/i, "");
    const { data: { user }, error: userError } = await userClient.auth.getUser(accessToken);

    if (userError || !user) {
      return jsonResponse({ error: "Invalid session" }, 401, origin);
    }

    const adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);

    if (deleteError) {
      // Keep provider details out of the public response.
      console.error("DOJO account deletion failed:", deleteError.message);
      return jsonResponse({ error: "Account deletion failed" }, 500, origin);
    }

    return jsonResponse({ success: true }, 200, origin);
  } catch (error) {
    console.error("DOJO account deletion unexpected error:", error);
    return jsonResponse({ error: "Account deletion failed" }, 500, origin);
  }
});
