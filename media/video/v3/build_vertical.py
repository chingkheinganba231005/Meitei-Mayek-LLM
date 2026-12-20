"""Write vertical.html from index.html: same scenes and timeline, 1080x1920 layout for Reels (vertical.css, window.VERT)."""
import pathlib

d = pathlib.Path(__file__).parent
s = (d / "index.html").read_text(encoding="utf-8")


def rep(old, new):
    global s
    assert s.count(old) == 1, old[:60]
    s = s.replace(old, new)


rep("</style>", "</style>\n<link rel=\"stylesheet\" href=\"vertical.css\">")
rep('<script src="../engine.js"></script>', '<script>window.VERT = true;</script>\n<script src="../engine.js"></script>')
# the lockup at the top, in the version for each background
rep('<div class="layer" id="bgDark"></div>', '<div class="layer" id="bgDark"></div>\n'
    '<img class="brand" id="brandR" src="../../brand/meiteilon-logo-on-red.svg" alt="MeiteiLon AI">\n'
    '<img class="brand" id="brandP" src="../../brand/meiteilon-logo.svg" alt="">\n'
    '<img class="brand" id="brandD" src="../../brand/meiteilon-logo-dark.svg" alt="">')
# the conversation's background drawn again over the top of the phone, so the zoomed phone fades out under the words
rep("<!-- F: how it works -->", '<div class="layer" id="curtain"></div>\n\n<!-- F: how it works -->')
# the end line breaks where it reads best
rep("Coming soon on Google Play and the App Store.", "Coming soon on Google Play<br>and the App Store.")
# arrows point down
for i in (1, 2):
    a = s.index(f'<svg class="arrow" id="ar{i}"')
    b = s.index("</svg>", a) + len("</svg>")
    s = s[:a] + (f'<svg class="arrow" id="ar{i}" viewBox="0 0 40 70"><path d="M20 8v52m-12-13 12 13 12-13" stroke="rgba(255,255,255,.5)" '
                 'stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>') + s[b:]
(d / "vertical.html").write_text(s, encoding="utf-8")
print("wrote vertical.html")
