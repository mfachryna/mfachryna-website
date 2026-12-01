import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { dev } from '$app/environment';

import { DATABASE_URL } from '$env/static/private';

/**
 * Prisma 7 removed `url` from the datasource block in schema.prisma. The
 * connection string is now supplied at runtime through a driver adapter
 * (here node-postgres), and to the CLI separately via prisma.config.ts.
 *
 * The adapter also owns the connection pool, which matters on serverless:
 * `max` caps how many connections a single instance can hold, so a burst of
 * cold starts cannot exhaust the database's connection limit.
 */
const globalForPrisma = global as unknown as {
	prisma: PrismaClient;
};

/**
 * The database is reached over the internet, so every remote connection is
 * encrypted. The certificate is not verified by default, because the server
 * still has a self-signed one. Once it has a real certificate, add
 * `sslmode=verify-full` to DATABASE_URL: node-postgres lets the connection
 * string override these options, so verification turns on with no code change.
 * A local database needs no TLS.
 */
function tlsFor(url: string) {
	try {
		const host = new URL(url).hostname;
		if (['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) return undefined;
	} catch {
		/* unparsable URL: still encrypt */
	}
	return { rejectUnauthorized: false };
}

function createClient() {
	const adapter = new PrismaPg({
		connectionString: DATABASE_URL,
		ssl: tlsFor(DATABASE_URL),
		max: dev ? 10 : 3,
		connectionTimeoutMillis: 5000,
		idleTimeoutMillis: 10000
	});

	return new PrismaClient({
		adapter,
		// Full query logging writes every statement and its parameters to the
		// hosting provider's logs. Keep it to dev only.
		log: dev ? ['query', 'info', 'warn', 'error'] : ['warn', 'error']
	});
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (dev) globalForPrisma.prisma = prisma;
