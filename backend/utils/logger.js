
import winston from "winston";

const logger = winston.createLogger({
    level: "info",

    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss"
        }),
        winston.format.json()
    ),

    transports: [
        new winston.transports.Console(),

        // Only successful activity logs
        new winston.transports.File({
            filename: "logs/activity.log",
            level: "info",
            format: winston.format.combine(
                winston.format((info) => {
                    return info.level === "info" ? info : false;
                })(),
                winston.format.json()
            )
        }),

        // Only error logs
        new winston.transports.File({
            filename: "logs/error.log",
            level: "error"
        })
    ]
});

export default logger;
