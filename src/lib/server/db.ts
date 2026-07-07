import pg from 'pg';

const pool = new pg.Pool({
	connectionString: process.env.DATABASE_URL || 'postgresql://chess:chess123@localhost:5432/chess_tournament'
});

pool.query('SELECT NOW()').then(() => {
	console.log('Connected to PostgreSQL');
}).catch((err) => {
	console.error('Failed to connect to PostgreSQL:', err.message);
});

export default pool;
