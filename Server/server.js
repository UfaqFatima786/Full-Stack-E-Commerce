import app from "./src/app.js";
import connectDB from "./src/db/db.js";
import env from "./src/config/env.js";

await connectDB();
app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
