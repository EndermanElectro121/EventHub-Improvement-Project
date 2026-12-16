
import winston from "winston";

winston.addColors({
  error: "red",
  warn: "yellow",
  info: "green"
});

const colorizer = winston.format.colorize();

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss"
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.printf((info) => {
        const { level, message, ...metadata } = info;

        const json = JSON.stringify({
          level,
          message,
          ...metadata
        });

        return colorizer.colorize(level, json);
      })
    })
  ]
});

export default logger;
