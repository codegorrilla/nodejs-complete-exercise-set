import { writeFile } from "node:fs/promises";
import http, { IncomingMessage, ServerResponse } from "node:http";

export const postServer = http.createServer(
	async (req: IncomingMessage, res: ServerResponse) => {
		const url = req.url ?? "/";
		const method = req.method ?? "GET";

		if (method === "POST" && url === "/create-user") {
			const chunks: Buffer[] = [];

			for await (const chunk of req) {
				chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
			}

			console.log(chunks);

			const parsedBody = Buffer.concat(chunks).toString();

			console.log("This is complete body ", parsedBody);

			const params = new URLSearchParams(parsedBody);

			console.log("this is the param ", params);

			const message = params.get("message") ?? "";

			console.log(message);

			try {
				await writeFile("users.txt", message);
				res.writeHead(303, { Location: "/" });
			} catch (error) {
				console.log(error);
				res.writeHead(500, { "content-type": "text/plain" });
				res.end("Failed to write message.");
				return;
			}

			res.end();
			return;
		}

		if (method === "GET" && url == "/") {
			res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
			res.end(`<!doctype html>
        <html lang="en">
            <head><meta charset="utf-8"><title>Create user</title></head>
            <body>
                <form action="/create-user" method="POST">
                    <label for="message">Message:</label>
                    <input id="message" name="message" type="text" required>
                    <button type="submit">Submit</button>
                </form>
            </body>
        </html>`);
			return;
		}

		res.writeHead(404, { "content-type": "text/plain" });
		res.end("Not found.");
	},
);
