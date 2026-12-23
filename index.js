import { isIP } from 'node:net'

export class GeoVerioError extends Error {
  constructor(message, status = null) {
    super(message)
    this.name = 'GeoVerioError'
    this.status = status
  }
}

function literal(value) {
  if (typeof value !== 'string' || value.includes('%') || !isIP(value)) {
    throw new TypeError('An IPv4 or IPv6 literal is required')
  }
  return value
}

function text(value, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new TypeError('Invalid input length')
  }
  return value.trim()
}

export class GeoVerio {
  constructor({apiKey = process.env.GEOVERIO_API_KEY, timeoutMs = 8000} = {}) {
    const key = apiKey?.trim()
    if (!key || !/^[!-~]+$/.test(key)) throw new TypeError('Set GEOVERIO_API_KEY')
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120000) {
      throw new TypeError('timeoutMs must be 1 to 120000')
    }
    async function send(host, path, params = {}, body) {
      const url = new URL('https://' + host + '.geoverio.com/v1/' + path)
      for (const [field, value] of Object.entries(params)) {
        if (value != null) url.searchParams.set(field, String(value))
      }
      const headers = {Authorization: 'Bearer ' + key, Accept: 'application/json'}
      if (body) headers['Content-Type'] = 'application/json'
      const signal = AbortSignal.timeout(timeoutMs)
      try {
        const result = await fetch(url, {method: body ? 'POST' : 'GET', signal, headers,
          redirect: 'manual', body: body ? JSON.stringify(body) : undefined})
        if (!result.ok) {
          await result.body?.cancel().catch(() => {})
          throw new GeoVerioError('GeoVerio HTTP ' + result.status, result.status)
        }
        return await result.json()
      } catch (err) {
        if (err instanceof GeoVerioError) throw err
        throw new GeoVerioError(signal.aborted ? 'Request timed out' : 'Invalid response or transport failure')
      }
    }
    this.ip = {
      lookup: async (address, fields) =>
        send('ip', 'ip/' + encodeURIComponent(literal(address)), {fields}),
      self: async fields => send('ip', 'ip/self', {fields}),
      batch: async (ips, fields) => {
        if (!Array.isArray(ips) || !ips.length || ips.length > 100) throw new TypeError('Provide 1 to 100 addresses')
        return send('ip', 'ip/batch', {}, {ips: Array.from(ips, literal), fields})
      }
    }
    this.address = {
      autocomplete: async (q, {state, limit} = {}) => {
        if (limit != null && (!Number.isInteger(limit) || limit < 1 || limit > 20)) throw new TypeError('Invalid limit')
        return send('autocomplete', 'autocomplete', {q: text(q, 2, 200), state, limit})
      }
    }
    this.tax = {lookup: async address => send('tax', 'tax', {address: text(address, 3, 300)})}
    this.payroll = {
      quick: async (gross, state, {frequency = 'biweekly', filing_status, state_allowances, pay_date} = {}) => {
        if (!Number.isFinite(gross) || gross <= 0) throw new TypeError('Gross must be positive')
        return send('payroll', 'paycheck/quick', {gross, state: text(state, 2, 2).toUpperCase(),
          frequency, filing_status, state_allowances, pay_date})
      }
    }
  }
}
