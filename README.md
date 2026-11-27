# Dev Quick Calc

Lightweight, MIT-licensed, 100% client-side offline developer calculators — zero tracking, zero external dependencies.

- **Live Demo (GitHub Pages):** https://toolskit-tools.github.io/dev-quick-calc/
- **Docker Hub Image:** https://hub.docker.com/r/tetang1230/dev-quick-calc
- **Full Online Toolkit (260+ Free Web Tools):** https://toolskit.cc

## Included Calculators

1. **Unix Timestamp Converter** — epoch seconds/milliseconds ↔ UTC ISO (`https://toolskit.cc/tools/timestamp`)
2. **Linux Chmod Calculator** — octal ↔ symbolic permissions & `chmod` command builder (`https://toolskit.cc/tools/chmod-calculator`)
3. **IPv4 CIDR Subnet Calculator** — netmask, wildcard, network/broadcast, usable host range (`https://toolskit.cc/tools/ipv4-calculator`)
4. **5-Field Cron Explainer** — human-readable breakdown for minute/hour/dom/month/dow (`https://toolskit.cc/tools/crontab-generator`)

## Local Development & Tests

```bash
node --test calc-core.test.mjs
```

## License

MIT License. Standalone open-source companion project; independent of the ToolsKit.cc web platform.
