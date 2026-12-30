"""학생 안내 쪽을 만드는 공통 틀. heroes.py, library.py, civ.py 가 불러 써요.
만들기: python3 home/_src/heroes.py  (글을 고친 뒤 다시 실행하면 home/<세계>/guide/ 가 새로 써져요)"""
import os, re, json, html
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://routinerun-edu.github.io/studia-kids/'


def ver():
    return json.load(open(os.path.join(ROOT, 'version.json')))['version']


def clip(name, alt, folder, cap=''):
    """폰 화면 짧은 장면: 소리 없이 되풀이, 누르면 멈춰요"""
    v = '{{H}}video/%s/%s' % (folder, name)
    return ('<figure class="ph"><button class="cl" type="button" aria-label="%s 장면 멈추기 또는 다시 보기">'
            '<video class="clip" src="%s.mp4" poster="%s.jpg" muted loop playsinline preload="none" aria-label="%s"></video></button>%s</figure>'
            % (alt, v, v, alt, '<figcaption>%s</figcaption>' % cap if cap else ''))


def table(head, rows, cls=''):
    h = ''.join('<th scope="col">%s</th>' % x for x in head)
    b = ''.join('<tr>' + ''.join(('<th scope="row">%s</th>' if i == 0 else '<td>%s</td>') % c for i, c in enumerate(r)) + '</tr>' for r in rows)
    return '<div class="tb %s" tabindex="0" role="region" aria-label="표"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (cls, h, b)


def steps(items):
    return '<ol class="do">' + ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in items) + '</ol>'


def sec(title, body, cls='', id=''):
    return '<section class="gs %s"%s><h2>%s</h2>%s</section>' % (cls, ' id="%s"' % id if id else '', title, body)


def build(world, name, app, pages, foot):
    """world: heroes 처럼 폴더 이름, pages: [(slug, 메뉴 이름, 제목, 한 줄 답, 설명, 본문, 꿀팁[], 이럴 땐[(q,a)])]"""
    v = ver()
    out = os.path.join(ROOT, 'home', world, 'guide')
    for i, (slug, nav, h1, ans, desc, body, tips, qa) in enumerate(pages):
        deep = 3 if slug else 2
        H = '../' * deep
        R = '../' * (deep + 1)
        G = '../' if slug else ''
        link = lambda s: (G + (s + '/' if s else '')) or './'
        menu = ''.join('<a href="%s"%s>%s</a>' % (link(p[0]), ' aria-current="page"' if p[0] == slug else '', p[1]) for p in pages)
        parts = ['<header class="gh"><h1>%s</h1><p class="ans">%s</p></header>' % (h1, ans), body]
        if tips:
            parts.append('<section class="gs tips"><h2>꿀팁</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % t for t in tips))
        if qa:
            parts.append('<section class="gs"><h2>이럴 땐?</h2>%s</section>' % ''.join('<details><summary>%s</summary><p>%s</p></details>' % x for x in qa))
        pn = ''
        if slug and i > 0:
            pn += '<a class="pv" href="%s"><small>앞 쪽</small>%s</a>' % (link(pages[i - 1][0]), pages[i - 1][1])
        if slug and i < len(pages) - 1:
            pn += '<a class="nx" href="%s"><small>다음 쪽</small>%s</a>' % (link(pages[i + 1][0]), pages[i + 1][1])
        if pn:
            parts.append('<nav class="pn" aria-label="앞뒤 쪽">%s</nav>' % pn)
        parts.append(foot)
        t = (nav if slug else '학생 안내') + ' | ' + name + ' 안내'
        page = '''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%s</title>
<meta name="description" content="%s">
<meta property="og:type" content="website">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%shome/%s/guide/%s">
<meta property="og:image" content="%shome/img/og-%s.jpg">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="{{H}}img/logo.png">
<link rel="stylesheet" href="{{R}}fonts/fonts.css?v=%s">
<link rel="stylesheet" href="{{H}}home.css?v=%s">
<link rel="stylesheet" href="{{H}}guide.css?v=%s">
</head>
<body class="gd" data-page="%s" data-dock="%s">
<div class="gw">
<nav class="gn" aria-label="%s 안내 메뉴"><b>%s 안내</b>%s</nav>
<main>
%s
</main>
</div>
<script src="{{H}}home.js?v=%s"></script>
<script src="{{H}}guide.js?v=%s"></script>
</body>
</html>
''' % (t, desc, t, desc, SITE, world, slug + '/' if slug else '', SITE, world, v, v, v, world, app, name, name, menu, '\n'.join(parts), v, v)
        page = page.replace('{{H}}', H).replace('{{R}}', R).replace('{{G}}', G)
        d = os.path.join(out, slug)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w').write(page)
    print(world, len(pages), 'pages')
