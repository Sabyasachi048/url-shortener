import 'dotenv/config';
import { buildApp } from './app.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);

const app = buildApp();

app.listen(PORT, () => {
	console.log(`URL shortener backend listening on http://localhost:${PORT}`);
});
