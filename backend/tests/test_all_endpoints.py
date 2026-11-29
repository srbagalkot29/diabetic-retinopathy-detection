import sys
sys.path.insert(0, r'c:\Projects\biology\dr_detection\backend')
from app.main import app
from fastapi.testclient import TestClient
import io
from PIL import Image, ImageDraw

# Synthetic fundus PNG
img = Image.new('RGB', (256, 256), (10,10,12))
draw = ImageDraw.Draw(img)
draw.ellipse((20,20,236,236), fill=(175,72,38))
draw.ellipse((155,110,195,150), fill=(245,200,120))
buf = io.BytesIO()
img.save(buf, format='PNG')
img_bytes = buf.getvalue()

with TestClient(app) as client:
    h = client.get('/health')
    assert h.status_code == 200 and h.json()['model_loaded'], f'Health failed: {h.text}'
    print('HEALTH OK')

    p = client.post('/predict?include_gradcam=true',
                    files={'file': ('fundus.png', img_bytes, 'image/png')})
    assert p.status_code == 200, f'Predict failed: {p.text}'
    d = p.json()
    assert 0 <= d['predicted_grade'] <= 4
    assert abs(sum(d['probabilities'].values()) - 1.0) < 1e-3
    assert d['gradcam_base64']
    print(f"PREDICT OK: {d['predicted_label']} {d['confidence']*100:.1f}%")

    r = client.post('/report?include_gradcam=false&report_id=DR-TEST',
                    files={'file': ('fundus.png', img_bytes, 'image/png')})
    assert r.status_code == 200, f'Report failed: {r.text}'
    assert r.headers['content-type'] == 'application/pdf'
    assert r.content[:4] == b'%PDF'
    print(f'REPORT PDF OK: {len(r.content)} bytes')

print('ALL TESTS PASSED')
