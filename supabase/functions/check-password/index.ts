import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  prefix: string;
  suffix: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { prefix, suffix }: RequestBody = await req.json();

    if (!prefix || !suffix) {
      return new Response(
        JSON.stringify({ error: "Missing prefix or suffix" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`,
      {
        headers: {
          "User-Agent": "WebSat-Password-Checker",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to check password");
    }

    const text = await response.text();
    const hashes = text.split("\n");

    let breached = false;
    let count = 0;

    for (const line of hashes) {
      const [hashSuffix, occurrences] = line.split(":");
      if (hashSuffix.trim() === suffix) {
        breached = true;
        count = parseInt(occurrences.trim(), 10);
        break;
      }
    }

    return new Response(
      JSON.stringify({ breached, count }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
