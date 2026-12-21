import http, { IncomingMessage, ServerResponse } from "node:http";

const server = http.createServer(
	(req: IncomingMessage, res: ServerResponse) => {
		console.log(req.url);
		console.log(req.method);

		const url = req.url;
		const method = req.method;

		// default route
		if (method === "GET" && url === "/") {
			res.setHeader("Content-type", "text/html");
			res.write(
				'<html lang="en"><head><title>Node.js core modules</title></head><body>Welcome to Node.js learning server</body></html>',
			);
			res.end();
		}

		const now = new Date();

		const healthData = {
			status: "OK",
			message: "Server is running",
			timeStamp: now.toDateString(),
		};

		//health check route
		if (method === "GET" && url === "/health") {
			res.setHeader("Content-type", "application/json");
			res.write(JSON.stringify(healthData));
			res.end();
		}

		res.writeHead(404, { "content-type": "text/plain" });
		res.end("Not found.");
	},
);

export default server;
