# Run after building: stamps each game's index.html with a version and writes version.txt next to it.
# When a game opens it asks for version.txt (never cached); if the site has a newer version than the
# copy the phone is showing, it reloads straight into the new one (instead of waiting up to 10 minutes).
import pathlib, time, re
root = pathlib.Path(__file__).parent
v = str(int(time.time()))
SNIP = """<script id="verCheck">(()=>{ const B = '%s'; try{ fetch('version.txt?' + Date.now(), {cache:'no-store'}).then(r=>r.ok ? r.text() : '').then(t=>{ t = t.trim();
  if(!/^\\d+$/.test(t) || t===B || sessionStorage.getItem('reloaded-' + t)) return; sessionStorage.setItem('reloaded-' + t, '1');
  const q = new URLSearchParams(location.search); q.set('v', t); location.replace(location.pathname + '?' + q + location.hash); }).catch(()=>{}); }catch(e){} })();</script>
"""
for d in ['', 'bowling/', 'baseball/', 'rugby/']:
    f = root/d/'index.html'; s = f.read_text()
    s = re.sub(r'<script id="verCheck">.*?</script>\n', '', s, flags=re.S)
    i = s.rindex('</body>'); s = s[:i] + SNIP % v + s[i:]
    f.write_text(s); (root/d/'version.txt').write_text(v + '\n')
print('stamped', v)
