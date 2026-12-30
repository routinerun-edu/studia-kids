"""찾기 쪽(home/find/) 만들기. 세 곳 안내의 제목과 '이럴 땐?'을 모아요. 안내를 고친 뒤 마지막에 실행해요.
만들기: python3 home/_src/find.py"""
import os, re, glob
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def rd(p):
    with open(os.path.join(H, p), encoding='utf8') as f:
        return f.read()


# 아이들이 묻는 말로 찾기: (질문, 답, 쪽)
ASK = [
    ('들판이 왜 잠겨 있어요?', '공부 체크 1개를 하고 마무리 상자를 열면 열려요.', 'heroes/guide/when/'),
    ('보스한테 자꾸 져요', '공부를 체크하면 힘이 세져요. 불은 좌우로 피해요.', 'heroes/guide/boss/'),
    ('알이 안 자라요', '알과 펫은 공부한 날에만 하루씩 자라요.', 'heroes/guide/pets/'),
    ('펫이 시무룩해요', '먹이를 주고 쓰다듬어 줘요. 펫은 죽지 않아요.', 'heroes/guide/pets/'),
    ('쿠키가 모자라요', '마음 체크, 출석, 보스 도전으로 모아요.', 'heroes/guide/items/'),
    ('비밀번호를 잊어버렸어요', '선생님께 말하면 새 비밀번호를 받을 수 있어요.', '../support/faq.html'),
    ('도서관에서 공부했는데 점수가 없어요', '히어로즈 [오늘]에서 직접 체크해야 점수가 들어와요.', 'library/guide/how/'),
    ('꽃이 안 늘어요', '25분을 채우고 [다 했어요]를 눌러요. 하루 8송이까지예요.', 'library/guide/flowers/'),
    ('날개는 어떻게 달아요?', '과목 랭킹 1등을 하면 달 수 있어요.', 'library/guide/wings/'),
    ('오늘은 무슨 미니게임이에요?', '요일마다 정해져 있어요. 오늘 게임에 불이 켜져 있어요.', 'civilization/guide/minigames/'),
]
W = [('heroes', '스터디아 히어로즈', 'h'), ('library', '달빛도서관', 'l'), ('civilization', '문명의 시작', 'c')]


def strip(s):
    return re.sub('<[^>]+>', '', s).strip()


out, n = '', 0
for w, name, c in W:
    rows = [(q, a, u, '') for q, a, u in ASK if u.startswith(w) or (c == 'h' and u.startswith('../'))]
    seen = {r[0] for r in rows}
    for p in sorted(glob.glob(os.path.join(H, w, 'guide', '**', 'index.html'), recursive=True)):
        t = rd(p)
        u = os.path.relpath(os.path.dirname(p), H).replace(os.sep, '/') + '/'
        m = re.search('<title>(.*?) [|]', t)
        nav, got = m[1], []
        words = ' '.join([nav] + [strip(x) for x in re.findall('<h[23][^>]*>(.*?)</h[23]>', t, re.S)] + [strip(x) for x in re.findall('<div><b>(.*?)</b>', t, re.S)]).replace('"', '')
        first = True
        if not u.endswith('guide/'):
            got.append((strip(re.search('<h1>(.*?)</h1>', t, re.S)[1]), strip(re.search('<p class="ans">(.*?)</p>', t, re.S)[1])))
        got += [(strip(a), strip(b)) for a, b in re.findall('<details><summary>(.*?)</summary><p>(.*?)</p></details>', t, re.S)]
        for q, a in got:
            if q not in seen:
                seen.add(q)
                rows.append((q, a, u, words if first else nav))
                first = False
    n += len(rows)
    li = ''.join('<li data-k="%s"><a href="../%s"><b>%s</b><span>%s</span></a></li>' % (nav, u, q, a) for q, a, u, nav in rows)
    out += '<section class="fs"><h2>%s</h2><ul>%s</ul></section>' % (name, li)
t = rd('together/index.html')
head = t[:t.index('<body')]
T, D = '궁금한 것 찾기 | 스터디아', '들판이 왜 잠겨 있는지, 알은 언제 자라는지, 오늘 미니게임은 무엇인지. 히어로즈, 달빛도서관, 문명의 시작에서 막힐 때 답을 찾아요.'
head = re.sub('<title>.*?</title>', '<title>%s</title>' % T, head)
head = re.sub('(name="description" content=|og:description" content=)"[^"]*"', lambda m: m[1] + '"' + D + '"', head)
head = re.sub('(og:title" content=)"[^"]*"', lambda m: m[1] + '"' + T + '"', head).replace('/home/together/', '/home/find/')
js = re.search('<script src="[.][.]/home[.]js[^>]*></script>', t)[0]
body = '''<body data-page="find" data-dock="아이디 신청하기|kids">
<main><section class="band"><div class="in"><h1 style="font-size:clamp(34px,4.4vw,54px)">무엇이 궁금해요?</h1><p class="lead">막히는 것을 그대로 적어 보세요.</p>
<form class="ask" id="find" role="search"><input type="search" name="q" aria-label="궁금한 것" placeholder="알이 안 자라요" autocomplete="off" enterkeyhint="search"><button class="btn">찾기</button></form>
<p class="fn" aria-live="polite"></p><div class="fr">%s</div>
<p class="lead" style="margin-top:44px">답이 없으면 <a class="more" href="../../support/faq.html">자주 묻는 질문</a>도 살펴보세요.</p></div></section></main>
%s
</body>
</html>
''' % (out, js)
os.makedirs(os.path.join(H, 'find'), exist_ok=True)
with open(os.path.join(H, 'find', 'index.html'), 'w', encoding='utf8') as f:
    f.write(head + body)
print('find', n, 'questions')
