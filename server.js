require("dotenv").config();

const express = require("express");
const crypto = require("crypto");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;

if (!LINE_CHANNEL_SECRET || !LINE_CHANNEL_ACCESS_TOKEN) {
  console.error("Missing required environment variables.");
  console.error("Required: LINE_CHANNEL_SECRET, LINE_CHANNEL_ACCESS_TOKEN");
  process.exit(1);
}

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  })
);

app.get("/", (req, res) => {
  res.status(200).json({
    ok: true,
    message: "LINE bot server is running"
  });
});

app.get("/health", (req, res) => {
  res.status(200).send("ok");
});

function validateSignature(req) {
  const signature = req.headers["x-line-signature"];
  if (!signature || !req.rawBody) return false;

  const expectedSignature = crypto
    .createHmac("sha256", LINE_CHANNEL_SECRET)
    .update(req.rawBody)
    .digest("base64");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

async function replyText(replyToken, text) {
  return axios.post(
    "https://api.line.me/v2/bot/message/reply",
    {
      replyToken,
      messages: [{ type: "text", text }]
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`
      },
      timeout: 15000
    }
  );
}

function buildReplyText(event) {
  const userText = event.message?.text?.trim() || "";
  const sourceType = event.source?.type || "unknown";
  const groupId = event.source?.groupId || null;
  const userId = event.source?.userId || null;

  if (userText === "/ping") {
    return "pong ✅";
  }

  if (userText === "/help") {
    return [
      "คำสั่งที่ใช้ได้ตอนนี้",
      "/help - ดูคำสั่ง",
      "/ping - ทดสอบบอท",
      "/id - ดูข้อมูล source",
      "",
      "ตอนนี้บอทอยู่โหมดเริ่มต้น พร้อมต่อ AI เพิ่มได้"
    ].join("\n");
  }

  if (userText === "/id") {
    return [
      `source: ${sourceType}`,
      `groupId: ${groupId || "-"}`,
      `userId: ${userId || "-"}`
    ].join("\n");
  }

  if (sourceType === "group") {
    return `รับข้อความจากกลุ่มแล้ว: ${userText}`;
  }

  return `รับข้อความแล้ว: ${userText}`;
}

app.post("/webhook", async (req, res) => {
  if (!validateSignature(req)) {
    return res.status(401).send("Invalid signature");
  }

  const events = Array.isArray(req.body.events) ? req.body.events : [];

  // LINE may send an empty events array during webhook verification.
  if (events.length === 0) {
    return res.sendStatus(200);
  }

  res.sendStatus(200);

  for (const event of events) {
    try {
      if (event.type !== "message") continue;
      if (event.message?.type !== "text") continue;
      if (!event.replyToken) continue;

      const reply = buildReplyText(event);
      await replyText(event.replyToken, reply);
    } catch (error) {
      const data = error.response?.data || error.message;
      console.error("Reply error:", JSON.stringify(data));
    }
  }
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ ok: false, error: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
