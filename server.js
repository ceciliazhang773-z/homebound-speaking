"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");

const ROOT = __dirname;
const API_KEY = (process.env.DEEPSEEK_API_KEY || "").trim();
const API_BASE = (process.env.DEEPSEEK_API_BASE || "https://api.deepseek.com").replace(/\/+$/, "");
const MODEL = (process.env.DEEPSEEK_MODEL || "deepseek-chat").trim();
const PORT = Number.parseInt(process.env.PORT || "8000", 10);
const MAX_BODY_SIZE = 24_000;
const MAX_HISTORY = 12;

const sceneIds = ["breakfast", "store", "school", "living"];
const allowedSpeakers = {
  breakfast: ["mr", "mrs"],
  store: ["cashier"],
  school: ["jake", "lily"],
  living: ["mr", "mrs", "jake", "lily"]
};
const expressions = ["neutral", "smile", "warm", "curious", "surprised", "tease"];

class APIError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(response, status, value) {
  const body = Buffer.from(JSON.stringify(value), "utf8");
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(body);
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    const declaredLength = Number(request.headers["content-length"]);
    if (!Number.isInteger(declaredLength) || declaredLength <= 0) {
      reject(new APIError(400, "请求格式不正确。"));
      request.resume();
      return;
    }
    if (declaredLength > MAX_BODY_SIZE) {
      reject(new APIError(413, "请求内容过长，请缩短后重试。"));
      request.resume();
      return;
    }

    let size = 0;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_SIZE) {
        request.destroy();
        reject(new APIError(413, "请求内容过长，请缩短后重试。"));
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new APIError(400, "请求格式不正确。"));
      }
    });
    request.on("error", (error) => reject(error));
  });
}

function parseCharacterLine(value, speakers) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new APIError(502, "AI 生成的剧本格式不正确，请重新生成。");
  }
  const { speaker, en, zh } = value;
  if (
    !speakers.includes(speaker) ||
    typeof en !== "string" ||
    !en.trim() ||
    en.length > 280 ||
    typeof zh !== "string" ||
    !zh.trim() ||
    zh.length > 400
  ) {
    throw new APIError(502, "AI 生成的台词缺少角色、英文或中文翻译，请重新生成。");
  }
  return {
    speaker,
    en: en.trim(),
    zh: zh.trim(),
    expression: expressions.includes(value.expression) ? value.expression : "neutral"
  };
}

async function requestDeepSeek(messages, maxTokens) {
  if (!API_KEY) {
    throw new APIError(
      503,
      "服务器还没有配置 DeepSeek API 密钥。请按 README 的说明在终端设置 DEEPSEEK_API_KEY，再重启服务。"
    );
  }
  if (!API_BASE.startsWith("https://")) {
    throw new APIError(500, "DEEPSEEK_API_BASE 必须使用 HTTPS。");
  }

  let response;
  try {
    response = await fetch(`${API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 1.05,
        max_tokens: maxTokens,
        response_format: { type: "json_object" }
      }),
      signal: AbortSignal.timeout(50_000)
    });
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new APIError(504, "等待 DeepSeek 回复超时，请重试。");
    }
    throw new APIError(502, "暂时无法连接 DeepSeek。请检查网络后重试。");
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new APIError(502, "DeepSeek 未接受此 API 密钥。请检查密钥并重启服务。");
    }
    if (response.status === 429) {
      throw new APIError(503, "DeepSeek 当前请求过多或额度不足。请稍后再试并检查账号额度。");
    }
    if (response.status >= 500) {
      throw new APIError(502, "DeepSeek 服务暂时不可用，请稍后重试。");
    }
    throw new APIError(502, "DeepSeek API 请求失败。请检查模型名称和 API 服务配置。");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new APIError(502, "DeepSeek 返回的数据不是有效 JSON。请重试。");
  }
  const content = result?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new APIError(502, "DeepSeek 没有返回可用回复，请重试。");
  }
  try {
    return JSON.parse(content.trim());
  } catch {
    throw new APIError(502, "DeepSeek 回复的内容不是有效 JSON，请重试。");
  }
}

async function generateDailyScenes() {
  const today = new Date().toISOString().slice(0, 10);
  const system = [
    "You write gentle, realistic US homestay English-practice roleplays for a Chinese high-school exchange student at A2 English level.",
    "Return a single valid JSON object, and nothing else.",
    "Every spoken English line must be short, clear, natural American English, normally 5-12 words. Provide accurate, natural Simplified Chinese translations.",
    "Do not include real news or claim fiction is real.",
    "Use Mr. Smith (mr), Mrs. Smith (mrs), Jake (jake), Lily (lily), plus cashier (cashier) only in the store and Jake or Lily at school.",
    "For every scene, write a fresh, plausible moment. The first 2 lines are a natural exchange between characters; the third line is a simple, direct question inviting the learner to speak.",
    "Use a different question in every scene. Expressions must be neutral, smile, warm, curious, surprised, or tease. Avoid stereotypes and long idioms."
  ].join(" ");
  const user = [
    `Make a fresh set of four daily scenes for ${today}. Variation seed: ${randomBytes(8).toString("hex")}.`,
    "Return this shape: {\"date\":\"YYYY-MM-DD\",\"scenes\":{\"breakfast\":{\"intro\":\"one brief English sentence\",\"lines\":[{\"speaker\":\"mr or mrs\",\"en\":\"...\",\"zh\":\"...\",\"expression\":\"...\"},{\"speaker\":\"mr or mrs\",\"en\":\"...\",\"zh\":\"...\",\"expression\":\"...\"},{\"speaker\":\"mr or mrs\",\"en\":\"...\",\"zh\":\"...\",\"expression\":\"curious\"}]},\"store\":{\"intro\":\"...\",\"lines\":[three lines using cashier for every speaker]},\"school\":{\"intro\":\"...\",\"lines\":[three short lines spoken by jake or lily]},\"living\":{\"intro\":\"...\",\"lines\":[three lines spoken only by mr, mrs, jake, or lily]}}}.",
    "Every scene must have exactly three line objects with speaker, en, zh, and expression. The last line of each scene must ask the learner an easy question. All intro text must be English."
  ].join(" ");
  const generated = await requestDeepSeek([
    { role: "system", content: system },
    { role: "user", content: user }
  ], 1700);
  if (!generated || typeof generated !== "object" || !generated.scenes) {
    throw new APIError(502, "DeepSeek 返回的每日剧本结构不正确，请重试。");
  }

  const scenes = {};
  for (const sceneId of sceneIds) {
    const scene = generated.scenes[sceneId];
    if (!scene || typeof scene.intro !== "string" || !scene.intro.trim() || scene.intro.length > 240) {
      throw new APIError(502, "每日场景说明格式不正确，请重试。");
    }
    if (!Array.isArray(scene.lines) || scene.lines.length !== 3) {
      throw new APIError(502, "每日对话没有包含三句完整台词，请重试。");
    }
    scenes[sceneId] = {
      intro: scene.intro.trim(),
      lines: scene.lines.map((line) => parseCharacterLine(line, allowedSpeakers[sceneId]))
    };
  }
  return { date: today, scenes };
}

async function generateReply(payload) {
  const { scene, userText } = payload;
  let { character, question, history } = payload;
  if (!sceneIds.includes(scene)) throw new APIError(400, "场景无效，请重新选择。");
  if (typeof userText !== "string" || !userText.trim() || userText.length > 1200) {
    throw new APIError(400, "没有检测到有效回答，请重试。");
  }
  if (!allowedSpeakers[scene].includes(character)) character = allowedSpeakers[scene][0];
  if (typeof question !== "string" || question.length > 280) question = "";
  if (!Array.isArray(history)) history = [];

  const system = [
    "You are continuing an immersive US high-school homestay roleplay with a Chinese learner at beginner-to-intermediate English level.",
    "Stay in character, be warm and conversational, and return exactly one JSON object with keys speaker, en, zh, expression.",
    "Keep spoken English to 1-2 short everyday sentences (normally under 22 words); use simple words and never lecture. Give an accurate Simplified Chinese translation in zh.",
    "If the student asks for repetition or slower speech, restate the meaning in simpler, shorter English. If they mix Chinese or ask how to say something, give its natural English phrase and warmly invite them to try it in a sentence.",
    "If there is a clear grammar mistake, gently model the corrected phrase as part of the conversation, without a grading list.",
    "Respond meaningfully to what they actually said; ask at most one easy follow-up question.",
    `Use only these character ids: ${allowedSpeakers[scene].join(", ")}.`,
    "Use only these expressions: neutral, smile, warm, curious, surprised, tease. Do not add markdown or any text outside the JSON."
  ].join(" ");
  const sceneNames = {
    breakfast: "morning breakfast with the Smith host parents",
    store: "a neighborhood convenience-store order",
    school: "a friendly school-hallway chat between classes",
    living: "relaxing with the Smith family after school"
  };
  const context = `Today's roleplay scene: ${sceneNames[scene]}. The character who invited the learner was ${character}; the question was: ${question || "a simple question about their day"}.`;
  const messages = [
    { role: "system", content: system },
    { role: "system", content: context }
  ];
  for (const turn of history.slice(-MAX_HISTORY)) {
    if (
      turn &&
      (turn.role === "user" || turn.role === "assistant") &&
      typeof turn.content === "string" &&
      turn.content.trim()
    ) {
      messages.push({ role: turn.role, content: turn.content.trim().slice(0, 1200) });
    }
  }
  messages.push({ role: "user", content: userText.trim() });
  const reply = parseCharacterLine(await requestDeepSeek(messages, 220), allowedSpeakers[scene]);
  if (reply.en.split(/\s+/).length > 44) {
    throw new APIError(502, "AI 回复太长了。请再说一次，我会换个短一点的回答。");
  }
  return reply;
}

function sendFile(response, filePath) {
  const mimeTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webmanifest": "application/manifest+json; charset=utf-8"
  };
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(response, 404, { error: "未找到此页面。" });
      return;
    }
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
      "Content-Length": content.length,
      "X-Content-Type-Options": "nosniff"
    });
    response.end(content);
  });
}

async function handleRequest(request, response) {
  const pathname = new URL(request.url, "http://localhost").pathname;
  if (request.method === "GET" && pathname === "/api/health") {
    sendJson(response, 200, {
      ready: Boolean(API_KEY),
      provider: "DeepSeek",
      model: MODEL,
      message: API_KEY ? "DeepSeek 已配置。" : "尚未配置 DEEPSEEK_API_KEY。"
    });
    return;
  }

  if (request.method === "POST" && (pathname === "/api/session" || pathname === "/api/chat")) {
    let payload;
    try {
      payload = await readJson(request);
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new APIError(400, "请求格式不正确。");
      }
      const result = pathname === "/api/session"
        ? await generateDailyScenes()
        : await generateReply(payload);
      sendJson(response, 200, result);
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof APIError) {
        sendJson(response, error.status, { error: error.message });
      } else {
        console.error("API request failed:", error.message);
        sendJson(response, 500, { error: "服务器暂时出错，请重试。" });
      }
    }
    return;
  }

  if (pathname.startsWith("/api/")) {
    sendJson(response, 404, { error: "未找到此 API 接口。" });
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 405, { error: "不支持此请求方式。" });
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendJson(response, 400, { error: "页面路径格式不正确。" });
    return;
  }
  const parts = decodedPath.split("/").filter(Boolean);
  if (parts.some((part) => part.startsWith(".")) || decodedPath.endsWith(".py")) {
    sendJson(response, 404, { error: "未找到此页面。" });
    return;
  }
  const requestedPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const filePath = path.resolve(ROOT, `.${requestedPath}`);
  if (!filePath.startsWith(`${ROOT}${path.sep}`) && filePath !== path.join(ROOT, "index.html")) {
    sendJson(response, 404, { error: "未找到此页面。" });
    return;
  }
  sendFile(response, filePath);
}

if (!API_BASE.startsWith("https://")) {
  throw new Error("DEEPSEEK_API_BASE 必须使用 HTTPS。");
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT 必须是 1 到 65535 之间的数字。");
}

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error("Request failed:", error.message);
    if (!response.destroyed && !response.headersSent) {
      sendJson(response, 500, { error: "服务器暂时出错，请重试。" });
    }
  });
});

server.listen(PORT, "127.0.0.0", () => {
  console.log(`Homebound 已启动：http://localhost:${PORT}`);
  console.log(`DeepSeek: ${MODEL} (${API_KEY ? "已配置" : "尚未配置 API 密钥"})`);
});

process.on("SIGINT", () => {
  console.log("\n正在关闭网页服务。");
  server.close(() => process.exit(0));
});
