#!/usr/bin/env python3
"""Package both verified builds without storing the same media twice."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
LIMIT = 20 * 1024 * 1024
IGNORE = {'__pycache__', 'node_modules', '.git', '.DS_Store', 'Thumbs.db'}
TOP_LEVEL = (
    '.gitignore', 'README.md', 'CHECKS.md', 'PERFORMANCE.md', 'RELEASE.md', 'ATTRIBUTION.md',
    'assets-source.tsv', 'hero-assets.tsv', 'package.json', 'package-lock.json',
    'index.html', 'tsconfig.json', 'vite.config.ts',
)
TREES = ('dist', 'dist-web', 'src', 'scripts', '.github/workflows')

def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

def included_files() -> list[Path]:
    files = {ROOT / name for name in TOP_LEVEL}
    files.update(p for pattern in ('qa-*.cjs', 'qa-*.mjs') for p in ROOT.glob(pattern))
    for tree in TREES:
        files.update(p for p in (ROOT / tree).rglob('*') if p.is_file()
                     and not IGNORE.intersection(p.relative_to(ROOT).parts))
    if not all(p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(ROOT) for p in files):
        raise RuntimeError('A required release file is missing or is a symbolic link')
    return sorted(files)

def write_member(archive: zipfile.ZipFile, name: str, content: bytes) -> None:
    info = zipfile.ZipInfo(name, (2026, 12, 23, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o100644 << 16
    archive.writestr(info, content, compresslevel=6)

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    package = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
    version = package['version']
    name = f'ABC-Auto-Plus-v{version}.zip'
    if not re.fullmatch(r'\d+\.\d+\.\d+', version) or output.name != name:
        raise SystemExit(f'Use output name {name}')
    if output.exists():
        raise SystemExit('Output already exists; refusing to replace a release')
    html = (ROOT / 'dist/index.html').read_bytes()
    if b'<script type="module">' not in html or b'<style>' not in html:
        raise SystemExit('Build the portable dist before packaging')
    web = ROOT / 'dist-web'
    if (web / '.shared-assets.json').exists():
        raise SystemExit('Create the archive from a fresh complete SEO build, not another archive')
    pages = json.loads((web / 'seo-pages.json').read_text(encoding='utf-8'))
    if pages['base'] != '/' or pages['siteBase'] or (web / 'sitemap.xml').exists():
        raise SystemExit('Use the default domain-independent SEO build')
    if len(pages['records']) != 253 or sum(r['robots'] == 'index,follow' for r in pages['records']) != 250:
        raise SystemExit('Invalid SEO inventory')
    for page in pages['records']:
        p = web / page['url'].strip('/') / 'index.html'
        content = p.read_bytes()
        if b'data-prerendered="true"' not in content or b'example.test' in content or b'abc-preview.test' in content:
            raise SystemExit(f'Invalid generated page: {page["url"]}')
        if (b'application/ld+json' in content) != (page['robots'] == 'index,follow'):
            raise SystemExit(f'Incorrect structured data: {page["url"]}')
    manifest = json.loads((ROOT / 'scripts/release-assets.json').read_text(encoding='utf-8'))
    for relative, expected in manifest.items():
        if not relative.startswith('assets/') or '..' in Path(relative).parts:
            raise SystemExit(f'Invalid asset path: {relative}')
        for tree in ('public', 'dist', 'dist-web'):
            if sha256(ROOT / tree / relative) != expected:
                raise SystemExit(f'Asset missing or changed: {tree}/{relative}')
    intro = (
        f'ABC Auto+ · {version}\n\n'
        '1. Распакуйте ZIP целиком в новую папку.\n'
        '2. Для просмотра без установки откройте dist/index.html в Chrome или Edge.\n'
        '   Папка dist/assets должна оставаться рядом.\n'
        '3. Для SEO-версии потребуется Node.js: в папке проекта выполните\n'
        '   node scripts/preview-seo.mjs\n'
        '   и откройте http://127.0.0.1:4173/ (остановка Ctrl+C).\n'
        '   Скрипт автоматически восстановит общие ресурсы из dist/assets.\n'
        '   Для подготовки dist-web к хостингу: node scripts/restore-web-assets.mjs.\n'
        '4. Для разработки и публикации см. README.md и RELEASE.md.\n\n'
        'Это учебная витрина. Формы не отправляют заявки; реальные цены, наличие, контакты и права на материалы требуют проверки.\n'
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    files = included_files()
    shared = {}
    selected = []
    for file in files:
        rel = file.relative_to(ROOT).as_posix()
        if rel.startswith('dist-web/assets/'):
            asset = file.relative_to(web).as_posix()
            portable = ROOT / 'dist' / asset
            if portable.is_file() and sha256(file) == sha256(portable):
                shared[asset] = sha256(file)
                continue
        selected.append(file)
    assert len(shared) >= len(manifest), 'Expected shared public assets'
    marker = json.dumps({'version': 1, 'assets': shared}, sort_keys=True, indent=2).encode('utf-8')
    with tempfile.TemporaryDirectory(prefix='abc-release-', dir=output.parent) as tmp:
        candidate = Path(tmp) / name
        with zipfile.ZipFile(candidate, 'w') as archive:
            for file in selected:
                write_member(archive, file.relative_to(ROOT).as_posix(), file.read_bytes())
            write_member(archive, 'dist-web/.shared-assets.json', marker)
            write_member(archive, 'ОТКРОЙ-МЕНЯ.txt', intro.encode('utf-8-sig'))
        with zipfile.ZipFile(candidate) as archive:
            if archive.testzip() is not None or archive.read('dist/index.html') != html:
                raise SystemExit('Archive verification failed')
            names = archive.namelist()
            if len(set(names)) != len(names) or any(p.startswith(('/', '\\')) or '..' in Path(p).parts for p in names):
                raise SystemExit('Duplicate or unsafe archive member')
            for file in selected:
                assert hashlib.sha256(archive.read(file.relative_to(ROOT).as_posix())).hexdigest() == sha256(file)
            for asset, expected in shared.items():
                assert hashlib.sha256(archive.read('dist/' + asset)).hexdigest() == expected
        if candidate.stat().st_size >= LIMIT:
            raise SystemExit(f'Archive size {candidate.stat().st_size} exceeds 20 MiB delivery limit')
        candidate.rename(output)
    print(f'{name}: {len(selected) + 2} files, {len(shared)} shared assets, {output.stat().st_size} bytes, SHA-256 {sha256(output)}')

if __name__ == '__main__':
    main()
