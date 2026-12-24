import { json } from './_db.js'
export function onRequest() {
  return json({ status: 'ok', service: 'courselab-hub-edgeone', timestamp: new Date().toISOString() })
}
export default onRequest
