import test from 'node:test'
import assert from 'node:assert/strict'
import { parseChmodOctal, buildChmodFromBits, calculateIpv4Cidr, convertTimestamp, explainCron } from './calc-core.mjs'

test('chmod octal and bit conversion', () => {
  const res = parseChmodOctal('755')
  assert.equal(res.symbolic, 'rwxr-xr-x')
  assert.equal(res.command, 'chmod 755 <file>')
  assert.equal(parseChmodOctal('0600').symbolic, 'rw-------')
  assert.equal(parseChmodOctal('999'), null)
  const rebuilt = buildChmodFromBits(res.bits)
  assert.equal(rebuilt.octal, '755')
})

test('ipv4 CIDR calculation', () => {
  const c24 = calculateIpv4Cidr('192.168.1.42/24')
  assert.equal(c24.network, '192.168.1.0')
  assert.equal(c24.broadcast, '192.168.1.255')
  assert.equal(c24.netmask, '255.255.255.0')
  assert.equal(c24.firstHost, '192.168.1.1')
  assert.equal(c24.lastHost, '192.168.1.254')
  assert.equal(c24.usableHosts, 254)
  assert.equal(calculateIpv4Cidr('10.0.0.1/32').usableHosts, 1)
  assert.equal(calculateIpv4Cidr('999.0.0.1/24'), null)
})

test('timestamp conversion', () => {
  const sec = convertTimestamp('1700000000')
  assert.equal(sec.detectedUnit, 'seconds')
  assert.equal(sec.isoUtc, '2023-11-14T22:13:20.000Z')
  const iso = convertTimestamp('2023-11-14T22:13:20.000Z')
  assert.equal(iso.seconds, 1700000000)
})

test('cron expression explanation', () => {
  const parsed = explainCron('*/15 9-17 * * 1-5')
  assert.equal(parsed.fields.length, 5)
  assert.equal(parsed.fields[0].description, 'Every 15 minute(s)')
  assert.equal(parsed.fields[4].description, 'From day of week 1 through 5')
  assert.equal(explainCron('bad cron'), null)
})
