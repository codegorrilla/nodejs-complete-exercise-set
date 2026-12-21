import process from "node:process";
import "dotenv/config";

//import server from "./server";
import { postServer } from "./routes/PostRoute";

const port = process.env.PORT;

console.log(port);

//server.listen(port);
postServer.listen(port);
