import next from 'eslint-config-next/core-web-vitals'
const config = [...next, { ignores: ['.next/**', '.qa/**', 'playwright-report/**', 'test-results/**', 'out/**'] }]
export default config
