// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { server as mswServer } from '../src/test/server.ts'
import { createHandler, createProductionServer } from './production.ts'
import { products } from './products.ts'

const ORIGIN = 'http://localhost:3000'
const INDEX_HTML = '<!doctype html><div id="root"></div>'
const SECRET = 'fuera de dist'

let workDir: string
let distDir: string

// Un dist/ mínimo en una carpeta temporal, con un archivo justo al lado
// para comprobar que no se puede leer saliendo de dist/.
beforeAll(async () => {
  workDir = await mkdtemp(join(tmpdir(), 'dulces-petalos-'))
  distDir = join(workDir, 'dist')
  await mkdir(join(distDir, 'assets'), { recursive: true })
  await writeFile(join(distDir, 'index.html'), INDEX_HTML)
  await writeFile(join(distDir, 'robots.txt'), 'User-agent: *')
  await writeFile(join(distDir, 'assets', 'index-abc123.js'), 'console.log(1)')
  await writeFile(join(workDir, 'secret.txt'), SECRET)
})

afterAll(async () => {
  await rm(workDir, { recursive: true, force: true })
})

function get(path: string, method = 'GET') {
  return createHandler(distDir)(new Request(`${ORIGIN}${path}`, { method }))
}

describe('API falsa', () => {
  it('responde a /api/product con el mismo doble que en desarrollo', async () => {
    const response = await get('/api/product')

    expect(response.status).toBe(200)
    expect(await response.json()).toHaveLength(products.length)
  })

  it('devuelve 404 con {message} para un id que no existe', async () => {
    const response = await get('/api/product/no-existe')

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ message: 'Product not found' })
  })
})

describe('archivos de dist/', () => {
  it('sirve lo generado en /assets/ con su tipo y caché de un año', async () => {
    const response = await get('/assets/index-abc123.js')

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('text/javascript; charset=utf-8')
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
    expect(await response.text()).toBe('console.log(1)')
  })

  it('sirve los archivos sin hash obligando a revalidar', async () => {
    const response = await get('/robots.txt')

    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(response.headers.get('Cache-Control')).toBe('no-cache')
  })

  it('devuelve 404, y no la app, si falta un archivo con extensión', async () => {
    const response = await get('/assets/index-perdido.js')

    expect(response.status).toBe(404)
  })
})

describe('vuelta a la app (enrutado en cliente)', () => {
  it.each(['/', '/product/w5q6n', '/product/no-existe'])('devuelve index.html en %s', async (path) => {
    const response = await get(path)

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('text/html; charset=utf-8')
    expect(response.headers.get('Cache-Control')).toBe('no-cache')
    expect(await response.text()).toBe(INDEX_HTML)
  })
})

describe('no se sale de dist/', () => {
  it.each(['/..%2fsecret.txt', '/%2e%2e%2fsecret.txt', '/assets/..%2f..%2fsecret.txt', '/..%5csecret.txt'])(
    'no sirve %s',
    async (path) => {
      const response = await get(path)

      expect(response.status).toBe(404)
      expect(await response.text()).not.toContain(SECRET)
    },
  )

  it('no rompe con una codificación inválida', async () => {
    const response = await get('/%E0%A4%A.txt')

    expect(response.status).toBe(404)
  })
})

describe('métodos', () => {
  it('responde a HEAD con las cabeceras de GET y sin cuerpo', async () => {
    const response = await get('/api/product', 'HEAD')

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toMatch(/^application\/json/)
    expect(await response.text()).toBe('')
  })

  it('rechaza el resto con 405 y dice cuáles admite', async () => {
    const response = await get('/api/product', 'POST')

    expect(response.status).toBe(405)
    expect(response.headers.get('Allow')).toBe('GET, HEAD')
  })
})

describe('servidor detrás del proxy', () => {
  let baseUrl: string
  let server: ReturnType<typeof createProductionServer>

  beforeAll(async () => {
    // El setup global arranca MSW, que intercepta todo fetch para los tests de
    // la app. Aquí se prueba el servidor de verdad, así que se apaga en este
    // archivo (Vitest aísla cada archivo de test).
    mswServer.close()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    server = createProductionServer(distDir)
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })

  afterAll(async () => {
    vi.restoreAllMocks()
    await new Promise((resolve) => server.close(resolve))
    // Se vuelve a encender solo para que el cierre del setup global no falle.
    mswServer.listen()
  })

  async function firstImgUrl(headers: Record<string, string> = {}) {
    const response = await fetch(`${baseUrl}/api/product`, { headers })
    const [first] = (await response.json()) as { imgUrl: string }[]
    return first.imgUrl
  }

  it('construye imgUrl con el protocolo y el host públicos que reenvía el proxy', async () => {
    const imgUrl = await firstImgUrl({ 'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': 'plantas.example.com' })

    expect(imgUrl).toBe(`https://plantas.example.com/images/${products[0].imageFile}`)
  })

  it('con varios proxies toma el primer valor, que es el que vio el navegador', async () => {
    const imgUrl = await firstImgUrl({
      'X-Forwarded-Proto': 'https, http',
      'X-Forwarded-Host': 'plantas.example.com, interno:3000',
    })

    expect(imgUrl).toBe(`https://plantas.example.com/images/${products[0].imageFile}`)
  })

  it('sin proxy usa el host de la petición y http', async () => {
    const imgUrl = await firstImgUrl()

    expect(imgUrl).toBe(`${baseUrl}/images/${products[0].imageFile}`)
  })

  it('ignora un protocolo reenviado que no sea http o https', async () => {
    const imgUrl = await firstImgUrl({ 'X-Forwarded-Proto': 'javascript' })

    expect(imgUrl.startsWith('http://')).toBe(true)
  })

  it('responde 405 sin construir la petición', async () => {
    const response = await fetch(`${baseUrl}/api/product`, { method: 'DELETE' })

    expect(response.status).toBe(405)
  })

  it('responde 400 si el host reenviado no forma una URL válida', async () => {
    const response = await fetch(`${baseUrl}/api/product`, { headers: { 'X-Forwarded-Host': 'mal host' } })

    expect(response.status).toBe(400)
  })

  it('deja una línea en el registro por cada petición', async () => {
    await (await fetch(`${baseUrl}/api/product/w5q6n`)).text()

    // La línea se escribe al terminar de enviar, así que puede llegar justo después.
    await vi.waitFor(() =>
      expect(console.log).toHaveBeenCalledWith(expect.stringMatching(/^GET \/api\/product\/w5q6n 200 \d+ms$/)),
    )
  })
})
