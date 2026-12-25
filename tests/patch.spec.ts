import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

describe('cordis.patch.yml', () => {
  const patch = readFileSync(join(process.cwd(), 'cordis.patch.yml'), 'utf8')

  it('inserts the plugin row and extends the official permission presets', () => {
    expect(patch).toContain('- insert:')
    expect(patch).toContain('id: plan-build-mode')
    expect(patch).toContain("name: '@xth26/dsh-plan-build-mode'")
    // The plugin row itself carries no config (hot-mountable pure insert).
    expect(patch).not.toMatch(/- id: plan-build-mode[\s\S]*?^      config:/m)
    // The permission override restates the shipped presets and adds the
    // OpenCode-style modes; no `!!js` (keeps the patch statically valid).
    expect(patch).toContain('id: permission')
    expect(patch).toContain('oc-plan')
    // oc-build was removed; the stock workspace-write preset is Build mode.
    expect(patch).not.toContain('oc-build')
    expect(patch).toContain('workspace-write')
    // workspace-write must precede oc-plan: they share knobs, so an old
    // session still recorded as `oc-build` (now unknown) resolves to the
    // first matching preset — it must land on Build (workspace-write), not
    // fall into Plan just because oc-plan was listed first.
    const presets = patch.slice(patch.indexOf('presets:'))
    expect(presets.indexOf('workspace-write')).toBeLessThan(presets.indexOf('oc-plan'))
    expect(patch).toContain('danger-full-access')
    expect(patch).not.toMatch(/!!js/)
  })
})
