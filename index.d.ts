export type Report = Record<string, unknown>
export class GeoVerioError extends Error {
  constructor(message: string, status?: number | null)
  status: number | null
}
export class GeoVerio {
  constructor(options?: {apiKey?: string, timeoutMs?: number})
  ip: {
    lookup(address: string, fields?: string): Promise<Report>
    self(fields?: string): Promise<Report>
    batch(ips: string[], fields?: string): Promise<Report>
  }
  address: {autocomplete(q: string, options?: {state?: string, limit?: number}): Promise<Report>}
  tax: {lookup(address: string): Promise<Report>}
  payroll: {quick(gross: number, state: string, options?: {
    frequency?: string, filing_status?: string, state_allowances?: number, pay_date?: string
  }): Promise<Report>}
}
