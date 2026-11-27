// Standalone MIT-licensed offline calculation core (zero proprietary source).

export function parseChmodOctal(octalStr) {
  const clean = String(octalStr).trim().replace(/^0(?=\d{3}$)/, '')
  if (!/^[0-7]{3}$/.test(clean)) return null
  const digits = clean.split('').map(Number)
  const roles = ['owner', 'group', 'public']
  const bits = {}
  const sym = digits.map((d, i) => {
    const r = Boolean(d & 4)
    const w = Boolean(d & 2)
    const x = Boolean(d & 1)
    bits[roles[i]] = { r, w, x }
    return `${r ? 'r' : '-'}${w ? 'w' : '-'}${x ? 'x' : '-'}`
  }).join('')
  return { octal: clean, symbolic: sym, bits, command: `chmod ${clean} <file>` }
}

export function buildChmodFromBits(bits) {
  const val = (b) => (b.r ? 4 : 0) + (b.w ? 2 : 0) + (b.x ? 1 : 0)
  const octal = `${val(bits.owner)}${val(bits.group)}${val(bits.public)}`
  return parseChmodOctal(octal)
}

export function ipToInt(ip) {
  const parts = String(ip).trim().split('.')
  if (parts.length !== 4) return null
  let num = 0
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null
    const n = Number(p)
    if (n < 0 || n > 255) return null
    num = (num * 256) + n
  }
  return num >>> 0
}

export function intToIp(num) {
  const n = num >>> 0
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')
}

export function calculateIpv4Cidr(cidrStr) {
  const raw = String(cidrStr).trim()
  const [ipPart, prefixPart] = raw.split('/')
  if (!ipPart || prefixPart === undefined || !/^\d+$/.test(prefixPart)) return null
  const prefix = Number(prefixPart)
  if (prefix < 0 || prefix > 32) return null
  const ipInt = ipToInt(ipPart)
  if (ipInt === null) return null
  const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0)
  const wildcardInt = (~maskInt) >>> 0
  const networkInt = (ipInt & maskInt) >>> 0
  const broadcastInt = (networkInt | wildcardInt) >>> 0
  const totalAddresses = Math.pow(2, 32 - prefix)
  let usableHosts = 0
  let firstHost = intToIp(networkInt)
  let lastHost = intToIp(broadcastInt)
  if (prefix === 32) {
    usableHosts = 1
  } else if (prefix === 31) {
    usableHosts = 2
  } else {
    usableHosts = Math.max(0, totalAddresses - 2)
    firstHost = intToIp((networkInt + 1) >>> 0)
    lastHost = intToIp((broadcastInt - 1) >>> 0)
  }
  return {
    cidr: `${intToIp(networkInt)}/${prefix}`,
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    netmask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
  }
}

export function convertTimestamp(input) {
  const raw = String(input).trim()
  if (!raw) return null
  if (/^-?\d+$/.test(raw)) {
    const n = Number(raw)
    const isMs = Math.abs(n) >= 1e12
    const ms = isMs ? n : n * 1000
    const d = new Date(ms)
    if (Number.isNaN(d.getTime())) return null
    return {
      seconds: Math.floor(ms / 1000),
      milliseconds: ms,
      isoUtc: d.toISOString(),
      detectedUnit: isMs ? 'milliseconds' : 'seconds',
    }
  }
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return null
  return {
    seconds: Math.floor(d.getTime() / 1000),
    milliseconds: d.getTime(),
    isoUtc: d.toISOString(),
    detectedUnit: 'date-string',
  }
}

const CRON_FIELDS = [
  { name: 'Minute', min: 0, max: 59 },
  { name: 'Hour', min: 0, max: 23 },
  { name: 'Day of Month', min: 1, max: 31 },
  { name: 'Month', min: 1, max: 12 },
  { name: 'Day of Week', min: 0, max: 7 },
]

function explainCronPart(expr, field) {
  if (expr === '*') return `Every ${field.name.toLowerCase()}`
  if (/^\*\/(\d+)$/.test(expr)) {
    const step = Number(expr.slice(2))
    if (step <= 0) return null
    return `Every ${step} ${field.name.toLowerCase()}(s)`
  }
  if (/^\d+(,\d+)*$/.test(expr)) {
    const vals = expr.split(',').map(Number)
    if (vals.some(v => v < field.min || v > field.max)) return null
    return `At ${field.name.toLowerCase()} ${vals.join(', ')}`
  }
  if (/^(\d+)-(\d+)$/.test(expr)) {
    const [a, b] = expr.split('-').map(Number)
    if (a < field.min || b > field.max || a > b) return null
    return `From ${field.name.toLowerCase()} ${a} through ${b}`
  }
  if (/^(\d+)-(\d+)\/(\d+)$/.test(expr)) {
    const [, a, b, s] = expr.match(/^(\d+)-(\d+)\/(\d+)$/)
    const na = Number(a), nb = Number(b), ns = Number(s)
    if (na < field.min || nb > field.max || na > nb || ns <= 0) return null
    return `Every ${ns} ${field.name.toLowerCase()}(s) from ${na} through ${nb}`
  }
  return null
}

export function explainCron(expr) {
  const parts = String(expr).trim().split(/\s+/)
  if (parts.length !== 5) return null
  const fields = []
  for (let i = 0; i < 5; i++) {
    const desc = explainCronPart(parts[i], CRON_FIELDS[i])
    if (!desc) return null
    fields.push({ field: CRON_FIELDS[i].name, token: parts[i], description: desc })
  }
  return { expression: parts.join(' '), fields }
}
