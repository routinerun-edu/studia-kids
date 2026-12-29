/* 새 스터디아(2027-01-04 한국 0시) 안내 바꾸기.
   .ngn = 1/4부터 보이는 글, .ngo = 1/3까지 보이는 글. 주소 뒤 ?new=1 이면 미리 보기, ?new=0 이면 옛 글 보기 */
(function(){var q=/[?&]new=([01])/.exec(location.search),live=q?q[1]==='1':new Date(Date.now()+9*36e5).toISOString().slice(0,10)>='2027-01-04';
window.NG_LIVE=live;document.querySelectorAll(live?'.ngo':'.ngn').forEach(function(e){e.remove()})})();
