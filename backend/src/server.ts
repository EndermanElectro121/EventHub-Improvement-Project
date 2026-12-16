
import "dotenv/config";
import app from "./app.js";
import logger from "./logger.js";

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  logger.info("EventHub API is running", {
    url: `http://localhost:${PORT}`
  });
});
