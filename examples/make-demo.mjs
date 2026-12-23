// Run in a separate temporary directory. The generated files are never overwritten.
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const directory = resolve('demo-files')
mkdirSync(directory)
writeFileSync(
  resolve(directory, 'hello.txt'),
  'The demo bird is a kingfisher.\n',
  { flag: 'wx' },
)
const config = {
  mcpServers: {
    filesystem: {
      command: 'npx',
      args: [
        '--yes',
        '@modelcontextprotocol/server-filesystem@2.5.0',
        '--read-only',
        '--confine-roots',
        directory,
      ],
    },
  },
}
writeFileSync('config.json', JSON.stringify(config, null, 2) + '\n', {
  flag: 'wx',
})
console.log('Demo directory:', directory)
