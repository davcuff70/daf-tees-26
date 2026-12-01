import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "src/pages");
const port = Number(process.env.PORT) || 4173;
const tables = {
  featured: { id: "1320573", size: 100 },
  products: { id: "1310178", size: 200 },
};
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
}

async function fetchRows(token, table) {
  const url = `https://api.baserow.io/api/database/rows/table/${table.id}/?user_field_names=true&size=${table.size}`;
  const result = await fetch(url, {
    headers: { Authorization: `Token ${token}` },
  });

  if (!result.ok) {
    throw new Error(`Baserow returned status ${result.status} for table ${table.id}`);
  }

  const data = await result.json();
  if (!Array.isArray(data.results)) {
    throw new Error(`Baserow returned an unexpected response for table ${table.id}`);
  }
  return data.results;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (url.pathname === "/api/homepage" || url.pathname === "/api/products") {
    if (request.method !== "GET") {
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    const token = process.env.BASEROW_API_TOKEN;
    if (!token) {
      sendJson(response, 500, {
        error: "BASEROW_API_TOKEN is missing from .env. Restart the server after adding it.",
      });
      return;
    }

    try {
      if (url.pathname === "/api/homepage") {
        const [featured, products] = await Promise.all([
          fetchRows(token, tables.featured),
          fetchRows(token, tables.products),
        ]);
        sendJson(response, 200, { featured, products });
      } else {
        const results = await fetchRows(token, tables.products);
        sendJson(response, 200, { results });
      }
    } catch (error) {
      console.error(`Could not load data from ${url.pathname}:`, error);
      sendJson(response, 502, { error: error.message });
    }
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405);
    response.end("Method not allowed");
    return;
  }

  try {
    const pathname = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
    const filePath = path.resolve(root, `.${pathname}`);
    const relativePath = path.relative(root, filePath);
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    });
    if (request.method === "HEAD") {
      response.end();
    } else {
      createReadStream(filePath).pipe(response);
    }
  } catch (error) {
    if (error.code === "ENOENT" || error instanceof URIError) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    console.error("Could not serve requested file:", error);
    response.writeHead(500);
    response.end("Internal server error");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Local site available at http://127.0.0.1:${port}`);
});
