// CORS has two categories of requests

// 01.simple requests
// method => GET,POST,HEAD
// headers => CORS safe-listed headers => Accept, Accept-Language, Content-Language,Content-Type
// Content-Type is limited to application/x-www-form-urlencoded, multipart/formdata, text/plain

// 02. Pre-flighted request
// Methods as PUT, DELETE, PATCH => If method POST/GET has headers like Authorization it means the request would be a Pre-flighted request.
// Headers like X-Client-Version, Authorization, Content-Type
// Content-Type as application/json

import process from "node:process";
import express, { Request, Response, Nextfunction } from "express";
import cors, { CorsOptions } from "cors";
import "dotenv/config";
import { error, timeStamp } from "node:console";

const app = express();
const port = process.env.PORT || 5001;

// built-in json body parser
app.use(express.json());

// ----
// 01. Dynamic origin whitelist config
// ---
const allowedOrigins: (string | RegExp)[] = [
	"http://localhost:3000",
	"http://localhost:5173",
	/^https:\/\/([a-z0-9]+)\.mydomain\.com$/, // Subdomain
];

const corsOptions: CorsOptions = {
	origin: (
		origin: string | undefined,
		callback: (err: Error | null, allow?: boolean) => void,
	) => {
		if (!origin) {
			return callback(null, true); // Non browser requests where origin is undefined
		}

		const isAllowed = allowedOrigins.some((allowed) => {
			if (typeof allowed === "string") {
				return allowed === origin;
			}

			return allowed.test(origin);
		});

		if (isAllowed) {
			callback(null, true);
		} else {
			callback(
				new Error(
					`CORS Policy rejection: Origin '${origin}' is not authorized`,
				),
				false,
			);
		}
	},

	/**
	 * methods: Allowed HTTP verbs for preflight checks
	 */
	methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

	/**
	 * allowedHeaders: Headers the browser is permitted to send in requests
	 */
	allowedHeaders: [
		"Content-type",
		"Authorization",
		"X-Requested-With",
		"X-Client-Version",
	],

	/**
	 * exposedHeaders: Whitelists headers that browsers are allowed to access via JS
	 * (e.g. response.headers.get('X-Server-Timestamp')).
	 */
	exposedHeaders: [
		"X-Server-Timestamp",
		"X-RateLimit-Limit",
		"X-RateLimit-Remaining",
	],

	credentials: true,
	maxAge: 86400,
	optionsSuccessStatus: 200,
};

// apply cors middleware globally
app.use(cors(corsOptions));

// ----
// 02.Demo endpoints
// ----
app.get("/api/public-data", (req: Request, res: Response) => {
	res.setHeader("X-Server-Timestamp", new Date().toISOString());
	res.setHeader("X-RateLimit-Limit", "100");
	res.setHeader("X-RateLimit-Remaining", "95");

	res.json({
		status: "success",
		message: "Public data fetched successfully across origins",
		clientOrigins: req.headers.origin || "Same origin or non-browser",
		timeStamp: new Date().toISOString(),
	});
});

// Protected POST endpoint requiring credentials and custom header
app.post("/api/secure-action", (req: Request, res: Response) => {
	const clientVersion = req.headers["X-client-version"];
	const cookies = req.headers.cookie;

	res.setHeader("X-Server-Timestamp", new Date().toISOString());
	res.json({
		status: "success",
		message: "Secure action executed successfully",
		receivedClientVersion: clientVersion || "none",
		receivedCookies: cookies || "no cookies sent",
	});
});

// route with Route-specific CORS configuration (e.g. strict internal webhook)
const strictInternalCors = cors({
	origin: "http://localhost:3000",
	methods: ["POST"],
	credentials: false,
});

app.post(
	"/api/strict-webhook",
	strictInternalCors,
	(req: Request, res: Response) => {
		res.json({
			status: "success",
			message: "Triggered strict webhook",
		});
	},
);

// ----
// 03. Centralized Error handling for CORS rejections
// ----

app.use((err: Error, req: Request, res: Response, next: Nextfunction) => {
	if (err.message && err.message.startsWith("CORS policy rejection")) {
		res.status(403).json({
			error: "Fobidden",
			reason: "CORS Origin denied",
			detail: err.message,
			blockedOrigin: req.headers.origin || "unknown",
		});

		return;
	}

	res.status(500).json({
		error: "Internal server error",
		message: err.message,
	});
});

app.listen(port, () => {
	console.log(`[CORS Crash Course Server] running on http://localhost:${port}`);
	console.log(`Allowed origins: ${JSON.stringify(allowedOrigins)}`);
});
