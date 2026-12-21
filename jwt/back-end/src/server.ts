// JWT

// JWT is a compact URL-safe means of transferring user claims between two parties. Commonly used for
// 01. Stateless authentication
// 02. Information exchange

// Anatomoy of a JWT
// A JWT consists of 3 parts separated by period(.) as Base64URL(Header).Base64URL(Payload).Signature
// Signature: HMAC-SHA256(Header+'.'+Payload,SecretKey)

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";

const app = express();

const port = process.env.PORT || 5002;

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

const access_token = process.env.ACCESS_SECRET_TOKEN;
const refresh_token = process.env.REFRESH_TOKEN_SECRET;

export interface UserTokenPayload extends JwtPayload {
	userId: string;
	email: string;
	role: "admin" | "user" | "editor";
}

// Extend Express request interface to hold authenticated user info
declare global {
	namespace Express {
		interface Request {
			user?: UserTokenPayload;
		}
	}
}

app.listen(port, () => {
	console.log(`[JWT Crash Course]: Server running successfully on ${port}`);
});
