"""Finds where faces are in photos (detection only, no identification) and saves
a focal point per image to src/data/focal-points.json, so thumbnails and headers
crop around faces instead of cutting them off. Run after adding photos:

    pip install "opencv-python-headless<5"
    python3 tools/detect-faces.py

The basic face detector also fires on brickwork and insulation, so a detection
only counts if it is a large face (a portrait), or a smaller one that is either
in a black-and-white area or mostly skin tones.
"""
import cv2, os, json, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'data', 'focal-points.json')
casc = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, 'haarcascade_frontalface_default.xml'))


def real_faces(small):
    grey = cv2.equalizeHist(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY))
    short = min(small.shape[:2])
    found = casc.detectMultiScale(grey, scaleFactor=1.1, minNeighbors=8, minSize=(int(short * 0.06),) * 2)
    ycc = cv2.cvtColor(small, cv2.COLOR_BGR2YCrCb)
    sat = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)[:, :, 1]
    keep = []
    for (x, y, w, h) in found:
        size = w / short
        box_sat = sat[y:y + h, x:x + w].mean()
        r = ycc[y:y + h, x:x + w]
        skin = ((r[:, :, 1] > 133) & (r[:, :, 1] < 173) & (r[:, :, 2] > 77) & (r[:, :, 2] < 127)).mean()
        if size >= 0.2 or (size >= 0.1 and (box_sat < 20 or skin >= 0.5)):
            keep.append((x, y, w, h))
    return keep


points = {}
for path in sorted(glob.glob(os.path.join(ROOT, 'public', 'images', '**', '*'), recursive=True)):
    rel = os.path.relpath(path, os.path.join(ROOT, 'public')).replace(os.sep, '/')
    if not rel.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')) or rel.startswith('images/clients/'):
        continue
    img = cv2.imread(path)
    if img is None:
        continue
    h, w = img.shape[:2]
    s = 900 / max(h, w)
    small = cv2.resize(img, (int(w * s), int(h * s)))
    faces = real_faces(small)
    if faces:
        x0 = min(f[0] for f in faces); y0 = min(f[1] for f in faces)
        x1 = max(f[0] + f[2] for f in faces); y1 = max(f[1] + f[3] for f in faces)
        points['/' + rel] = {'x': round((x0 + x1) / 2 / small.shape[1], 3), 'y': round((y0 + y1) / 2 / small.shape[0], 3)}

with open(OUT, 'w') as f:
    json.dump(points, f, indent=2)
print(f'{len(points)} images with faces -> {os.path.relpath(OUT, ROOT)}')
for k in points: print(' ', k)
