/* بناء موقع ثبات:
   src/  = الكود المقروء اللي بنعدّل عليه (js و css)
   site/ = الموقع نفسه. هون بيطلع assets/app.js و app.css وباقي الملفات مضغوطة، وكل رابط بصفحات HTML بياخد رقم نسخة (?v=)
   التشغيل: cd tools && npm install && npm run build */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site'), out = path.join(site, 'assets'), src = path.join(root, 'src');
const common = { bundle: true, minify: true, charset: 'utf8', legalComments: 'none', outdir: out, logLevel: 'warning' };

/* الشيدر نص داخل الجافاسكربت: بنشيل تعليقاته وفراغاته */
const shaders = {
  name: 'shaders', setup(b) {
    b.onLoad({ filter: /src[\\/]js[\\/](globe|depth)\.js$/ }, a => ({
      loader: 'js',
      contents: fs.readFileSync(a.path, 'utf8').replace(/`#version 300 es[^`]*`/g, t => {
        const [head, ...rest] = t.split('\n');
        return head.trim() + '\\n' + rest.join(' ').replace(/\/\*.*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([;{},=+*()<>?:]) ?/g, '$1').trim();
      })
    }));
  }
};
await build({ ...common, target: 'es2019', format: 'iife', plugins: [shaders], nodePaths: [path.join(root, 'tools/node_modules')], entryPoints: { app: path.join(src, 'js/home.js'), book: path.join(src, 'js/book.js') } });
await build({ ...common, target: ['chrome80', 'safari14', 'firefox85'], external: ['*.woff2', '*.webp'], entryPoints: { app: path.join(src, 'css/home.css'), book: path.join(src, 'css/book.css'), faq: path.join(src, 'css/faq.css') } });

/* رقم النسخة: من محتوى الملف نفسه. إذا تغيّر الملف بيتغيّر الرقم، فالزبون دايماً بياخد الجديد، والقديم بضل محفوظ عنده */
const ver = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const stamp = (ref, dir) => {
  const clean = ref.replace(/\?v=[0-9a-f]{8}$/, ''), f = clean.startsWith('/') ? path.join(site, clean) : path.join(dir, clean);
  if (/^(https?:|data:|mailto:|#)/.test(clean) || !/\.(js|css|webp|avif|png|jpg|mp4|woff2)$/.test(clean)) return ref;
  if (!fs.existsSync(f)) throw new Error('ملف ناقص: ' + clean);
  return clean + '?v=' + ver(f);
};
for (const n of ['app', 'book', 'faq']) {
  const f = path.join(out, n + '.css');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/url\(((?:fonts|img)\/[^)?]+)\)/g, (m, u) => `url(${stamp(u, out)})`));
}
for (const n of ['index.html', 'faq.html', 'book/index.html']) {
  const f = path.join(site, n), dir = path.dirname(f), old = fs.readFileSync(f, 'utf8');
  const html = old.replace(/\b(src|srcset|href|poster|data-(?:full|video|poster|s|l|back|depth|mask))="([^"\s]+)"/g, (m, a, u) => `${a}="${stamp(u, dir)}"`);
  if (html !== old) fs.writeFileSync(f, html);
  /* نظام الحماية بيمنع أي ستايل أو كود جوّا الصفحة نفسها */
  const bad = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').match(/ style="|<style|<script(?![^>]*\bsrc=)| on[a-z]+="/g);
  if (bad) throw new Error(`${n}: في كود جوّا الصفحة رح تمنعه الحماية: ${bad.length}`);
}
for (const f of ['app.js', 'app.css', 'book.js', 'book.css', 'faq.css']) console.log(f.padEnd(9), (fs.statSync(path.join(out, f)).size / 1024).toFixed(1) + ' KB');
