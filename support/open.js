/* 새 스터디아(2026-12-30 한국 0시) 안내 바꾸기.
   .ngn = 12/30부터 보이는 글, .ngo = 12/29까지 보이는 글. 주소 뒤 ?new=1 이면 미리 보기, ?new=0 이면 옛 글 보기 */
(function(){var q=/[?&]new=([01])/.exec(location.search),live=q?q[1]==='1':new Date(Date.now()+9*36e5).toISOString().slice(0,10)>='2026-12-30';
window.NG_LIVE=live;document.querySelectorAll(live?'.ngo':'.ngn').forEach(function(e){e.remove()})})();
