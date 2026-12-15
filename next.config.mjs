// standalone: the Docker image runs .next/standalone/server.js without the full node_modules
export default { output: 'standalone', agentRules: false, experimental: { agentUpgrade: false } };
