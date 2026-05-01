    import fetch from "node-fetch";
    import * as cheerio from "cheerio";
    import OpenAI from "openai";

    export default async (event) => {
    // Allow GET for sanity checks
    if (event.httpMethod === "GET") {
        return new Response(
        JSON.stringify({ status: "akai function alive" }),
        {
            headers: { "Content-Type": "application/json" },
        }
        );
    }

    // Allow OPTIONS (preflight)
    if (event.httpMethod === "OPTIONS") {
        return new Response(null, {
        headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        },
        });
    }

    // Only reject truly unsupported methods
    if (event.httpMethod !== "POST") {
        return new Response("Method Not Allowed", { status: 405 });
    }

    try {
        if (!process.env.OPENAI_API_KEY) {
        throw new Error("OPENAI_API_KEY is missing");
        }

        const { prompt } = JSON.parse(event.body || "{}");

        const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        });

        const page = await fetch(
        "https://liquipedia.net/mobilelegends/Patch_1.9.64"
        );

        const html = await page.text();
        const $ = cheerio.load(html);

        $("#toc, script, style, nav").remove();
        const text = $("#mw-content-text").text();

        const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
            {
            role: "system",
            content:
                "You summarize Mobile Legends patch notes accurately. No guessing.",
            },
            {
            role: "user",
            content: `
    Here is Akai's patch history:

    ${text}

    TASK:
    - Extract ONLY the LATEST patch
    - Bullet points
    ${prompt ? `- User prompt: ${prompt}` : ""}
            `,
            },
        ],
        });

        return new Response(
        JSON.stringify({
            reply: completion.choices[0].message.content,
        }),
        {
            headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            },
        }
        );
    } catch (err) {
        console.error("Akai function error:", err);

        return new Response(
        JSON.stringify({ error: err.message }),
        {
            status: 500,
            headers: {
            "Access-Control-Allow-Origin": "*",
            },
        }
        );
    }
    };