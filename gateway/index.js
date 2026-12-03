import "dotenv/config";

import app from "./app.js";
import routes from "./routes/gatewayRoute.js";
import { startHealthChecks } from "./lib/healthChecker.js";

const PORT = process.env.PORT || 3000;

startHealthChecks(routes);

app.listen(PORT, () => {
  console.log(`server started on PORT ${PORT}`);
});
