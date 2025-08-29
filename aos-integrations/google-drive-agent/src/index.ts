import express from "express";
import cors from "cors";
import { config } from "./config";
import chatRoutes from "./routes";

console.log(config)

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', chatRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'Google Drive Agent' });
});

const PORT: number = process.env.PORT ? parseInt(process.env.PORT) : 8001;

app.listen(PORT, () => {
    console.log(`Google Drive agent listening on port ${PORT}`);
}); 