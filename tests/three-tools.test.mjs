// Exercise the optional developer build without a CDN or a running web server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

test('3D developer build renders local Three.js geometry in Chromium', async () => {
  const out = await mkdtemp(join(tmpdir(), 'mp-three-'));
  let browser;
  try {
    execFileSync(process.execPath, ['scripts/build.mjs', '--channel', 'dev', '--three-tools', '--out', out]);
    browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
    const page = await browser.newPage();
    const origin = 'http://localhost';
    const localFiles = new Map([
      ['/dev/', ['index.html', 'text/html']],
      ['/dev/vendor/three/three.module.js', ['vendor/three/three.module.js', 'text/javascript']],
      ['/dev/vendor/three/three.core.js', ['vendor/three/three.core.js', 'text/javascript']],
    ]);
    const outsideRequests = [];
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) outsideRequests.push(url.href);
      const file = url.origin === origin && localFiles.get(url.pathname);
      if (!file) return route.abort();
      return route.fulfill({ path: join(out, file[0]), contentType: file[1] });
    });
    await page.goto(origin + '/dev/');
    const pixels = await page.evaluate(async () => {
      const THREE = await import('./vendor/three/three.module.js');
      const renderer = new THREE.WebGLRenderer();
      renderer.setSize(32, 32);
      renderer.setClearColor(0x000000);
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ color: 0xff0000 })));
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 2;
      renderer.render(scene, camera);
      const gl = renderer.getContext();
      const read = (x, y) => {
        const color = new Uint8Array(4);
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, color);
        return Array.from(color);
      };
      return { center: read(16, 16), corner: read(0, 0) };
    });
    assert.deepEqual(pixels, { center: [255, 0, 0, 255], corner: [0, 0, 0, 255] });
    assert.deepEqual(outsideRequests, []);
  } finally {
    try {
      await browser?.close();
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  }
});
