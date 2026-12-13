#!/usr/bin/env python3
"""Generate case-study pages from content/work/<slug>.json.

    python tools/build_case_studies.py            # every JSON in content/work/
    python tools/build_case_studies.py tft-lab    # just one

Each JSON becomes docs/work/<slug>.html. The page shell (head, nav, contact
footer) is cut out of build_work_pages.PAGE, so the new pages and the eight
existing ones share one source for it; that script is imported, never
modified, and its own output stays byte-identical.

The JSON format is documented in content/schema/case-study.schema.json and,
in Spanish with examples, in planning/componentes.md. Media paths in the JSON
are relative to docs/ (for example "files/work/tft-lab/video/hero.mp4"); the
builder adds the "../" a page in docs/work/ needs. Full URLs pass through.

Components render as plain HTML with data-* hooks. docs/components.js wires
them up; docs/components-video.js is only fetched by pages that carry a video
component, so a page without video loads no video logic.
"""

import html
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import build_work_pages as base  # noqa: E402

ROOT = base.ROOT
CONTENT = ROOT / "content" / "work"
OUT = base.OUT

MONO_FONT = "&family=JetBrains+Mono:wght@400;500;700"


# ---------------------------------------------------------------- helpers

def esc(s):
    return html.escape(str(s), quote=True)


def inline(s):
    """Escape, then allow a tiny inline subset: **bold**, `code`, [text](url)."""
    s = esc(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)

    def link(m):
        text, href = m.group(1), m.group(2)
        ext = href.startswith("http")
        attrs = ' target="_blank" rel="noopener"' if ext else ""
        return f'<a href="{url(href)}"{attrs}>{text}</a>'

    return re.sub(r"\[(.+?)\]\((.+?)\)", link, s)


def url(path):
    """docs/-relative path -> path relative to docs/work/."""
    if not path:
        return ""
    if re.match(r"^(https?:|mailto:|#|/|data:|\.\./)", path):
        return path
    return "../" + path


def fail(msg):
    raise SystemExit(f"case study error: {msg}")


def need(obj, key, where):
    if key not in obj or obj[key] in (None, "", []):
        fail(f"{where}: missing required field '{key}'")
    return obj[key]


def ts(t):
    t = float(t)
    return f"{int(t // 60)}:{int(t % 60):02d}"


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-") or "x"


class Ids:
    """Unique ids per page, so two components never share one."""

    def __init__(self):
        self.seen = {}

    def __call__(self, stem):
        stem = slugify(stem)
        n = self.seen.get(stem, 0) + 1
        self.seen[stem] = n
        return stem if n == 1 else f"{stem}-{n}"


# ---------------------------------------------------------------- shell

def shell_parts():
    head, rest = base.PAGE.split('<main class="shell">', 1)
    marker = '  <footer class="footer" id="contact">'
    _, foot = rest.split(marker, 1)
    return head, marker + foot


def build_head(page):
    head, _ = shell_parts()
    title = page["title"]
    meta = page.get("description") or page["hero"]["one_liner"]
    out = (head.replace("{title}", esc(title))
               .replace("{meta}", esc(meta[:180]))
               .replace("{slug}", page["slug"]))
    out = out.replace("&display=swap", MONO_FONT + "&display=swap", 1)
    extra = '<link rel="stylesheet" href="../components.css">'
    if page.get("noindex"):
        extra = '<meta name="robots" content="noindex, nofollow">\n' + extra
    out = out.replace('<link rel="stylesheet" href="../style.css">',
                      '<link rel="stylesheet" href="../style.css">\n' + extra, 1)
    if page.get("share_image"):
        out = out.replace("https://hugolacaci.github.io/files/share-card.png",
                          "https://hugolacaci.github.io/" + page["share_image"], 1)
    return out + '<nav class="rail" aria-label="Page sections"></nav>\n\n<main class="shell">\n'


def build_foot(page):
    _, foot = shell_parts()
    scripts = '\n<script src="../components.js"></script>'
    scripts += "".join(f'\n<script src="{url(s)}"></script>' for s in page.get("scripts", []))
    return foot.replace("{scripts}", scripts)


# ---------------------------------------------------------------- frames + media

PENDING = "pending"


def is_pending(v):
    """A video field set to "pending" renders a placeholder until the recording exists."""
    return isinstance(v, str) and v.strip().lower() == PENDING


def video_placeholder(label, still=None, aspect=None):
    """Stand-in for a video that has not been recorded yet. With a still, the
    still is simply shown as the image (a "coming soon" badge reads as
    unfinished work to a visitor). Without one, a neutral placeholder."""
    style = f' style="aspect-ratio:{esc(aspect)}"' if aspect and not still else ""
    if still:
        return f'<img class="cs-media" src="{esc(url(still))}" alt="{esc(label)}" loading="lazy" decoding="async">'
    return (f'<div class="cs-vph" role="img" aria-label="Video coming soon: {esc(label)}"{style}>'
            '<span class="cs-vph-badge"><span class="cs-vph-tri" aria-hidden="true"></span>Video coming soon</span>'
            f'<span class="cs-vph-label">{esc(label)}</span></div>')

def media_html(m, where, eager=False):
    """An image or a (click-to-play) video. Used inside frames."""
    if is_pending(m.get("video")):
        return video_placeholder(m.get("alt") or m.get("label") or "Video", m.get("poster"), m.get("aspect"))
    if m.get("video"):
        poster = f' poster="{esc(url(m["poster"]))}"' if m.get("poster") else ""
        label = esc(m.get("alt") or m.get("label") or "Video")
        return (f'<video class="cs-media" controls playsinline preload="none"{poster} '
                f'aria-label="{label}"><source src="{esc(url(m["video"]))}" type="video/mp4"></video>')
    src = need(m, "image", where)
    alt = esc(m.get("alt", ""))
    wh = ""
    if m.get("w") and m.get("h"):
        wh = f' width="{int(m["w"])}" height="{int(m["h"])}"'
    load = "" if eager else ' loading="lazy"'
    pix = ' style="image-rendering:pixelated"' if m.get("pixelated") else ""
    return f'<img class="cs-media" src="{esc(url(src))}" alt="{alt}"{wh}{load} decoding="async"{pix}>'


def frame(kind, inner, opt=None):
    """Wrap product media in a neutral device frame."""
    opt = opt or {}
    kind = kind or "browser"
    if kind == "none":
        return f'<div class="frame frame-none"><div class="frame-body">{inner}</div></div>'
    if kind == "browser":
        addr = esc(opt.get("url", ""))
        return ('<div class="frame frame-browser">'
                '<div class="frame-bar" aria-hidden="true">'
                '<span class="frame-dots"><i></i><i></i><i></i></span>'
                f'<span class="frame-url">{addr}</span><span class="frame-pad"></span></div>'
                f'<div class="frame-body">{inner}</div></div>')
    if kind == "win11" and opt.get("bare"):
        # The capture already contains the app's own title bar: keep the window
        # shape and shadow, skip the drawn bar so there are not two.
        return f'<div class="frame frame-win frame-win-bare"><div class="frame-body">{inner}</div></div>'
    if kind == "win11":
        title = esc(opt.get("title", ""))
        return ('<div class="frame frame-win">'
                '<div class="frame-bar" aria-hidden="true">'
                '<span class="frame-app"></span>'
                f'<span class="frame-title">{title}</span>'
                '<span class="frame-ctrls"><i class="c-min"></i><i class="c-max"></i><i class="c-close"></i></span></div>'
                f'<div class="frame-body">{inner}</div></div>')
    if kind == "gba":
        scale = opt.get("scale", "auto")
        attr = "" if scale == "auto" else f' style="--px:{int(scale)}"'
        cap = esc(opt.get("title", ""))
        label = f'<span class="frame-gba-label" aria-hidden="true">{cap}</span>' if cap else ""
        return ('<div class="frame-gba-fit"><div class="frame frame-gba"' + attr + '>'
                f'<div class="frame-gba-screen">{inner}</div>{label}'
                '</div></div>')
    fail(f"unknown frame '{kind}' (use browser, win11, gba or none)")


def caption(text):
    return f'<figcaption class="figure-caption cs-caption">{inline(text)}</figcaption>' if text else ""


# ---------------------------------------------------------------- hero

LINK_KINDS = {
    "live": ("Live", " ↗"),
    "download": ("Download", ""),
    "code": ("Code", " ↗"),
}


def hero_links(links):
    out = []
    # Links that are not available yet go last, so they never split the real ones.
    links = [l for l in links if l.get("href")] + [l for l in links if not l.get("href")]
    for i, ln in enumerate(links):
        kind = ln.get("kind", "live")
        word, arrow = LINK_KINDS.get(kind, (kind.title(), ""))
        label = ln.get("label") or word
        if ln.get("size"):
            label += f" · {ln['size']}"
        cls = "btn btn-solid" if i == 0 else "btn"
        href = ln.get("href")
        if not href:
            note = ln.get("note", "not available")
            out.append(f'<span class="btn btn-idle"><span>{esc(label)} · {esc(note)}</span></span>')
            continue
        if kind == "download":
            attrs = " download" if not href.startswith("http") else ""
            out.append(f'<a class="{cls}" href="{esc(url(href))}"{attrs}><span>&#8595; {esc(label)}</span></a>')
        else:
            out.append(f'<a class="{cls}" href="{esc(url(href))}" target="_blank" rel="noopener"><span>{esc(label)}{arrow}</span></a>')
    return "".join(out)


def build_hero(page):
    h = page["hero"]
    title = h.get("title") or page["title"]
    out = []
    add = out.append
    add(f'  <header class="cs-hero" id="top" data-chapter="{esc(h.get("nav", "Top"))}">')
    add(f'    <canvas class="page-head-scope" data-seed="{esc(page["slug"])}" aria-hidden="true"></canvas>')
    add('    <div class="wrap">')
    add('      <a class="backlink" href="../index.html#projects">← All work</a>')
    add('      <div class="cs-hero-grid">')
    add('        <div class="cs-hero-text">')
    if h.get("eyebrow"):
        add(f'          <p class="label">{esc(h["eyebrow"])}</p>')
    add(f'          <h1 class="display page-title cs-title"><span class="misprint" data-text="{esc(title)}">{esc(title)}</span></h1>')
    add(f'          <p class="lead">{inline(need(h, "one_liner", "hero"))}</p>')
    add('        </div>')
    add('        <div class="cs-hero-meta">')
    facts = []
    if h.get("role"):
        facts.append(("Role", esc(h["role"])))
    for k, v in h.get("facts", []):
        facts.append((esc(k), esc(v)))
    if facts:
        add('          <dl class="cs-facts">')
        for k, v in facts:
            add(f'            <div><dt>{k}</dt><dd>{v}</dd></div>')
        add('          </dl>')
    if h.get("stack"):
        add('          <ul class="cs-stack" aria-label="Stack">')
        add("            " + "".join(f'<li class="disc">{esc(s)}</li>' for s in h["stack"]))
        add('          </ul>')
    if h.get("links"):
        add(f'          <div class="btn-row cs-hero-links">{hero_links(h["links"])}</div>')
    add('        </div>')
    add('      </div>')

    m = h.get("media")
    if m:
        if is_pending(m.get("video")):
            inner = video_placeholder(m.get("alt", "Product demo loop"), m.get("poster"), m.get("aspect", "16/10"))
        elif m.get("video"):
            poster = esc(url(need(m, "poster", "hero.media")))
            label = esc(m.get("alt", "Product demo loop"))
            inner = (f'<video class="cs-media cs-loop" data-hero-video muted loop playsinline preload="none" '
                     f'poster="{poster}" aria-label="{label}">'
                     f'<source data-src="{esc(url(m["video"]))}" type="video/mp4"></video>'
                     '<button class="cs-loop-toggle" type="button" data-video-toggle hidden aria-pressed="false">'
                     '<span class="cs-loop-ico" aria-hidden="true"></span><span class="cs-loop-txt">Pause</span></button>')
        else:
            inner = media_html(m, "hero.media", eager=True)
        add('      <div class="cs-hero-media" data-reveal>')
        add("        " + frame(m.get("frame", "browser"), inner, m))
        if m.get("caption"):
            add(f'        <p class="figure-caption cs-caption">{inline(m["caption"])}</p>')
        add('      </div>')
    add('    </div>')
    add('  </header>')
    return "\n".join(out)


# ---------------------------------------------------------------- blocks

def b_prose(b, ids):
    out = ['<div class="prose cs-prose" data-reveal>']
    if b.get("title"):
        out.append(f'<h3 class="cs-h3">{esc(b["title"])}</h3>')
    for p in b.get("paragraphs", []):
        out.append(f"<p>{inline(p)}</p>")
    if b.get("points"):
        # Key points: short scannable bullets after (or instead of) paragraphs.
        out.append('<ul class="cs-keylist">' + "".join(f"<li>{inline(x)}</li>" for x in b["points"]) + "</ul>")
    out.append("</div>")
    return "\n".join(out)


def b_points(b, ids):
    """Key points as a grid of small cards for readers who skim: an optional
    big figure, a bold title and one or two lines."""
    items = need(b, "items", "points")
    out = ['<div class="cs-points-wrap" data-reveal>']
    if b.get("title"):
        out.append(f'<h3 class="cs-h3">{esc(b["title"])}</h3>')
    out.append('<ul class="cs-points">')
    for it in items:
        big = (f'<span class="cs-point-big num">{esc(it["big"])}</span>' if it.get("big")
               else '<span class="cs-point-dot" aria-hidden="true"></span>')
        out.append(f'<li class="cs-point">{big}<span class="cs-point-title">{inline(need(it, "title", "points"))}</span>'
                   + (f'<span class="cs-point-text">{inline(it["text"])}</span>' if it.get("text") else "") + "</li>")
    out.append("</ul></div>")
    return "\n".join(out)


def b_stats(b, ids):
    items = need(b, "items", "stats")
    out = ['<div class="cs-stats" data-reveal>']
    for it in items:
        val = str(need(it, "value", "stats.items"))
        need(it, "source", f"stats item '{val}' (verified figures only: say where it comes from)")
        num = re.fullmatch(r"\d+(\.\d+)?", val)
        if num and it.get("count", True):
            dec = len(val.split(".")[1]) if "." in val else 0
            v = f'<span data-count="{esc(val)}" data-dec="{dec}">{esc(val)}</span>'
        else:
            v = esc(val)
        suf = f'<span class="suffix">{esc(it["suffix"])}</span>' if it.get("suffix") else ""
        out.append('<div class="cs-stat">'
                   f'<p class="cs-stat-value num">{v}{suf}</p>'
                   f'<p class="cs-stat-label">{esc(need(it, "label", "stats.items"))}</p>'
                   f'<p class="cs-stat-src"><span class="sr-only">Source: </span>{inline(it["source"])}</p>'
                   '</div>')
    out.append("</div>")
    if b.get("note"):
        out.append(f'<p class="figure-caption cs-caption">{inline(b["note"])}</p>')
    return "\n".join(out)


def b_annotated(b, ids):
    """Media with numbered markers and the explanations always visible beside it.
    Nothing has to be discovered by clicking: the list is the content, the
    markers only show where each point is. Hovering or focusing a point lights
    its marker up (and the other way round)."""
    m = need(b, "media", "annotated")
    spots = need(b, "hotspots", "annotated")
    base_id = ids(b.get("id", "annot"))
    marks, notes = [], []
    for i, s in enumerate(spots, 1):
        x, y = float(need(s, "x", "hotspot")), float(need(s, "y", "hotspot"))
        if not (0 <= x <= 100 and 0 <= y <= 100):
            fail(f"hotspot {i} in '{base_id}': x and y are percentages 0-100")
        title = esc(need(s, "title", "hotspot"))
        marks.append(f'<span class="cs-mark" data-i="{i}" style="--x:{x:g}%;--y:{y:g}%" aria-hidden="true">{i}</span>')
        notes.append(f'<li class="cs-callout" data-i="{i}">'
                     f'<span class="cs-callout-num" aria-hidden="true">{i}</span>'
                     f'<span class="cs-callout-body"><span class="cs-callout-title">{title}</span>'
                     f'<span class="cs-callout-text">{inline(s.get("text", ""))}</span></span></li>')
    inner = (f'<div class="cs-annot-media">{media_html(m, "annotated.media")}'
             f'<div class="cs-annot-marks">{"".join(marks)}</div></div>')
    head = f'<p class="cs-mono-label cs-annot-kicker">{esc(b.get("kicker", "What you are looking at"))}</p>'
    return (f'<figure class="cs-annot" id="{base_id}" data-annotated data-reveal>'
            f'<div class="cs-annot-grid"><div class="cs-annot-stage">{frame(b.get("frame", "browser"), inner, b)}</div>'
            f'<div class="cs-annot-side">{head}<ol class="cs-callouts">{"".join(notes)}</ol></div></div>'
            f'{caption(b.get("caption"))}</figure>')


def b_chaptered(b, ids):
    vid = ids(b.get("id", "chapters"))
    chapters = need(b, "chapters", "chaptered")
    poster = f' poster="{esc(url(b["poster"]))}"' if b.get("poster") else ""
    track = ""
    if b.get("captions"):
        c = b["captions"]
        track = (f'<track kind="captions" src="{esc(url(c["src"]))}" '
                 f'srclang="{esc(c.get("lang", "en"))}" label="{esc(c.get("label", "English"))}">')
    pending = is_pending(b.get("video"))
    if pending:
        video = video_placeholder(b.get("alt", "Demo video"), b.get("poster"), b.get("aspect", "16/10"))
    else:
      video = (f'<video class="cs-media" id="{vid}-video" controls playsinline preload="none"{poster} '
             f'aria-label="{esc(b.get("alt", "Demo video"))}">'
             f'<source src="{esc(url(need(b, "video", "chaptered")))}" type="video/mp4">{track}</video>')
    items = []
    for c in chapters:
        t = float(need(c, "t", "chapter"))
        desc = f'<span class="cs-ch-desc">{inline(c["text"])}</span>' if c.get("text") else ""
        inner = (f'<span class="cs-ch-time num">{ts(t)}</span>'
                 f'<span class="cs-ch-main"><span class="cs-ch-title">{esc(need(c, "title", "chapter"))}</span>{desc}</span>')
        if pending:
            items.append(f'<li><span class="cs-ch cs-ch-static">{inner}</span></li>')
        else:
            items.append(f'<li><button class="cs-ch" type="button" data-t="{t:g}" aria-controls="{vid}-video">{inner}</button></li>')
    hook = "" if pending else " data-chaptered"
    return (f'<figure class="cs-chaptered"{hook} data-reveal>'
            f'<div class="cs-chaptered-grid"><div class="cs-chaptered-player">{frame(b.get("frame", "browser"), video, b)}</div>'
            f'<nav class="cs-chapters" aria-label="Chapters"><p class="cs-mono-label">Chapters</p>'
            f'<ol class="cs-ch-list">{"".join(items)}</ol></nav></div>'
            f'{caption(b.get("caption"))}</figure>')


def b_compare_sync(b, ids):
    if any(is_pending(b.get(k, {}).get("video")) for k in ("left", "right")):
        sides = []
        for key in ("left", "right"):
            s = need(b, key, "compare-sync")
            ph = video_placeholder(s.get("label", key.title()), s.get("poster"), s.get("aspect", "3/2"))
            sides.append(f'<div class="cs-sync-side"><p class="cs-tag">{esc(s.get("label", key.title()))}</p>'
                         f'{frame(b.get("frame", "none"), ph, s)}</div>')
        return (f'<figure class="cs-sync" data-reveal><div class="cs-sync-grid">{sides[0]}{sides[1]}</div>'
                f'{caption(b.get("caption"))}</figure>')
    sides = []
    for key in ("left", "right"):
        s = need(b, key, "compare-sync")
        poster = f' poster="{esc(url(s["poster"]))}"' if s.get("poster") else ""
        v = (f'<video class="cs-media" muted playsinline preload="none"{poster} '
             f'aria-label="{esc(s.get("label", key))}">'
             f'<source data-src="{esc(url(need(s, "video", "compare-sync." + key)))}" type="video/mp4"></video>')
        sides.append(f'<div class="cs-sync-side"><p class="cs-tag">{esc(s.get("label", key.title()))}</p>'
                     f'{frame(b.get("frame", "none"), v, s)}</div>')
    return (f'<figure class="cs-sync" data-sync-compare data-reveal>'
            f'<div class="cs-sync-grid">{sides[0]}{sides[1]}</div>'
            '<div class="cs-sync-bar">'
            '<button class="btn btn-sm btn-solid" type="button" data-sync-toggle aria-pressed="false">'
            '<span class="cs-play-ico" aria-hidden="true"></span><span data-sync-label>Play both</span></button>'
            '<button class="btn btn-sm" type="button" data-sync-restart><span>Restart</span></button>'
            '<span class="cs-sync-time num" data-sync-time aria-live="off">0:00</span>'
            '<span class="cs-sync-track" aria-hidden="true"><span data-sync-progress></span></span>'
            '</div>'
            f'{caption(b.get("caption"))}</figure>')


def b_before_after(b, ids):
    bid = ids(b.get("id", "ba"))
    bf, af = need(b, "before", "before-after"), need(b, "after", "before-after")
    start = int(b.get("start", 50))
    wh = f' width="{int(b["w"])}" height="{int(b["h"])}"' if b.get("w") and b.get("h") else ""
    inner = (f'<div class="cs-ba" data-before-after style="--pos:{start}%">'
             f'<img class="cs-ba-after" src="{esc(url(need(af, "image", "after")))}" alt="{esc(af.get("alt", ""))}"{wh} loading="lazy" decoding="async">'
             f'<div class="cs-ba-before"><img src="{esc(url(need(bf, "image", "before")))}" alt="{esc(bf.get("alt", ""))}"{wh} loading="lazy" decoding="async"></div>'
             f'<span class="cs-tag cs-ba-tag is-before" aria-hidden="true">{esc(bf.get("label", "Before"))}</span>'
             f'<span class="cs-tag cs-ba-tag is-after" aria-hidden="true">{esc(af.get("label", "After"))}</span>'
             '<span class="cs-ba-line" aria-hidden="true"></span>'
             '<span class="cs-ba-knob" aria-hidden="true"></span>'
             f'<input class="cs-ba-range" id="{bid}" type="range" min="0" max="100" step="1" value="{start}" '
             f'aria-label="{esc(b.get("label", "Before and after: slide to compare"))}">'
             '</div>')
    return (f'<figure class="cs-ba-fig" data-reveal>{frame(b.get("frame", "browser"), inner, b)}'
            f'{caption(b.get("caption"))}</figure>')


def b_demo(b, ids):
    src = need(b, "src", "demo")
    title = esc(b.get("title", "Live demo"))
    poster = f'<img class="cs-demo-poster" src="{esc(url(b["poster"]))}" alt="" loading="lazy" decoding="async">' if b.get("poster") else ""
    timeout = int(b.get("timeout_ms", 12000))
    ar = esc(b.get("aspect", "16 / 10"))
    shown = esc(b.get("url_label") or re.sub(r"^https?://", "", src))
    note = f'<p class="cs-demo-note">{inline(b["note"])}</p>' if b.get("note") else ""
    return (f'<figure class="cs-demo" data-demo data-src="{esc(src)}" data-title="{title}" data-timeout="{timeout}" data-reveal>'
            '<div class="frame frame-browser">'
            '<div class="frame-bar"><span class="frame-dots" aria-hidden="true"><i></i><i></i><i></i></span>'
            f'<span class="frame-url">{shown}</span>'
            f'<a class="frame-open" href="{esc(src)}" target="_blank" rel="noopener">Open in new tab ↗</a></div>'
            f'<div class="frame-body cs-demo-stage" style="aspect-ratio:{ar}">{poster}'
            '<div class="cs-demo-cover">'
            f'<button class="btn btn-solid" type="button" data-demo-load><span>Load live demo</span></button>'
            f'{note}<p class="cs-demo-status" data-demo-status role="status"></p></div>'
            '<div class="cs-demo-fail" data-demo-fail hidden>'
            '<p class="cs-mono-label">Embed unavailable</p>'
            f'<p>The site did not load inside this frame. It may block embedding, or the connection timed out.</p>'
            f'<a class="btn btn-solid" href="{esc(src)}" target="_blank" rel="noopener"><span>Open in new tab ↗</span></a>'
            '</div></div></div>'
            f'{caption(b.get("caption"))}</figure>')


def b_frame(b, ids):
    m = need(b, "media", "frame")
    return (f'<figure class="cs-frame-fig" data-reveal>{frame(b.get("frame", "browser"), media_html(m, "frame.media"), b)}'
            f'{caption(b.get("caption"))}</figure>')


def b_frames(b, ids):
    items = need(b, "items", "frames")
    cells = [f'<div class="cs-frames-cell is-{esc(it.get("frame", "browser"))}">{b_frame(it, ids)}</div>' for it in items]
    return f'<div class="cs-frames">{"".join(cells)}</div>'


def paper_part(v):
    """An iteration step: a string, or {text, image, alt, code}."""
    if isinstance(v, str):
        return f"<p>{inline(v)}</p>"
    out = []
    if v.get("code"):
        out.append(f'<pre class="cs-pre">{esc(v["code"])}</pre>')
    if v.get("text"):
        out.append(f"<p>{inline(v['text'])}</p>")
    if v.get("image"):
        out.append(f'<img class="cs-iter-img" src="{esc(url(v["image"]))}" alt="{esc(v.get("alt", ""))}" loading="lazy" decoding="async">')
    return "".join(out)


def b_ai(b, ids):
    out = ['<div class="cs-paper cs-ai" data-reveal>']
    out.append('<header class="cs-paper-head">')
    out.append(f'<p class="cs-paper-kicker">{esc(b.get("kicker", "Process · How I directed the AI"))}</p>')
    if b.get("title"):
        out.append(f'<h3 class="cs-paper-title">{esc(b["title"])}</h3>')
    if b.get("intro"):
        out.append(f'<p class="cs-paper-intro">{inline(b["intro"])}</p>')
    out.append('</header>')

    if b.get("steps"):
        out.append('<ol class="cs-ai-steps">')
        for i, s in enumerate(b["steps"], 1):
            out.append(f'<li><span class="cs-ai-n">{i:02d}</span><p class="cs-ai-name">{esc(s["name"])}</p>'
                       f'<p class="cs-ai-text">{inline(s.get("text", ""))}</p></li>')
        out.append('</ol>')

    if b.get("excerpts"):
        out.append(f'<h4 class="cs-paper-sub">{esc(b.get("excerpts_title", "Excerpts"))}</h4>')
        out.append('<div class="cs-excerpts">')
        for e in b["excerpts"]:
            out.append('<figure class="cs-excerpt">'
                       f'<blockquote><p>{esc(need(e, "quote", "excerpt").replace("**", ""))}</p></blockquote>'
                       f'<figcaption><span class="cs-src">{esc(need(e, "source", "excerpt"))}</span></figcaption>'
                       + (f'<p class="cs-why"><span class="cs-why-k">Why it reads like this</span>{inline(e["note"])}</p>' if e.get("note") else "")
                       + '</figure>')
        out.append('</div>')

    for it in b.get("iterations", []):
        out.append(f'<h4 class="cs-paper-sub">{esc(it.get("title", "Prompt → result → correction → final"))}</h4>')
        out.append('<ol class="cs-iter">')
        for key, label in (("prompt", "Prompt"), ("result", "Result"), ("correction", "My correction"), ("final", "Final")):
            if it.get(key):
                out.append(f'<li class="cs-iter-step is-{key}"><p class="cs-iter-tag">{label}</p>{paper_part(it[key])}</li>')
        out.append('</ol>')

    if b.get("mistakes"):
        out.append(f'<h4 class="cs-paper-sub">{esc(b.get("mistakes_title", "What the AI got wrong, and how I caught it"))}</h4>')
        out.append('<ol class="cs-mistakes">')
        for m in b["mistakes"]:
            out.append('<li>'
                       f'<p class="cs-m-what">{inline(need(m, "what", "mistake"))}</p>'
                       + (f'<p class="cs-m-row"><span class="cs-m-k">Caught by</span>{inline(m["caught"])}</p>' if m.get("caught") else "")
                       + (f'<p class="cs-m-row"><span class="cs-m-k">Fix</span>{inline(m["fix"])}</p>' if m.get("fix") else "")
                       + (f'<p class="cs-m-src">{inline(m["source"])}</p>' if m.get("source") else "")
                       + '</li>')
        out.append('</ol>')
    out.append('</div>')
    return "\n".join(out)


def b_timeline(b, ids):
    out = ['<ol class="cs-timeline" data-reveal>']
    for it in need(b, "items", "timeline"):
        # Phases read better than calendar days: "phase" wins over "date".
        if it.get("phase"):
            date = esc(it["phase"])
        else:
            d = need(it, "date", "timeline")
            iso = it.get("iso") or (d if re.fullmatch(r"\d{4}(-\d{2}){0,2}", d) else "")
            date = f'<time datetime="{esc(iso)}">{esc(d)}</time>' if iso else esc(d)
        out.append('<li class="cs-tl-item">'
                   f'<p class="cs-tl-date num">{date}</p>'
                   f'<div class="cs-tl-body"><p class="cs-tl-title">{esc(need(it, "title", "timeline"))}</p>'
                   + (f'<p class="cs-tl-text">{inline(it["text"])}</p>' if it.get("text") else "")
                   + '</div></li>')
    out.append('</ol>')
    return "\n".join(out)


# ---- diagram

SIDES = ("left", "right", "top", "bottom")


def anchor(n, side):
    x, y, w, h = n["x"], n["y"], n["w"], n["h"]
    return {"left": (x, y + h / 2), "right": (x + w, y + h / 2),
            "top": (x + w / 2, y), "bottom": (x + w / 2, y + h)}[side]


def edge_path(a, b, e):
    fs = e.get("from_side", "right")
    tside = e.get("to_side", "left")
    if fs not in SIDES or tside not in SIDES:
        fail("diagram edge sides are left, right, top or bottom")
    x1, y1 = anchor(a, fs)
    x2, y2 = anchor(b, tside)
    pts = [(x1, y1)]
    if e.get("via"):
        pts += [tuple(p) for p in e["via"]]
    elif fs in ("left", "right") and tside in ("left", "right") and y1 != y2:
        mx = e.get("elbow_x", (x1 + x2) / 2)
        pts += [(mx, y1), (mx, y2)]
    elif fs in ("top", "bottom") and tside in ("top", "bottom") and x1 != x2:
        my = e.get("elbow_y", (y1 + y2) / 2)
        pts += [(x1, my), (x2, my)]
    pts.append((x2, y2))
    d = "M" + " L".join(f"{x:g} {y:g}" for x, y in pts)
    return d, pts


def svg_text(cls, x, y, text, anchor_="middle", line=14):
    lines = str(text).split("\n")
    y0 = y - (len(lines) - 1) * line / 2
    spans = "".join(f'<tspan x="{x:g}" y="{y0 + i * line:g}">{esc(t)}</tspan>' for i, t in enumerate(lines))
    return f'<text class="{cls}" text-anchor="{anchor_}" dominant-baseline="middle">{spans}</text>'


DG_KINDS = ("default", "ok", "review", "issue")


def diagram_svg(b, layout, did, cls):
    """One SVG for a layout: {width, height, nodes, edges, groups}."""
    W, H = int(need(layout, "width", "diagram")), int(need(layout, "height", "diagram"))
    nodes = {}
    for n in need(layout, "nodes", "diagram"):
        for k in ("id", "x", "y", "w", "h", "label"):
            need(n, k, f"diagram node {n.get('id', '?')}")
        nodes[n["id"]] = n
    defs = "".join(
        f'<marker id="{did}-arr-{k}" class="dg-arrow is-{k}" viewBox="0 0 10 10" refX="9" refY="5" '
        'markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z"/></marker>'
        for k in DG_KINDS)
    parts = [f'<defs>{defs}</defs>']
    for g in layout.get("groups", []):
        parts.append(f'<g class="dg-group"><rect x="{g["x"]}" y="{g["y"]}" width="{g["w"]}" height="{g["h"]}" rx="14"/>'
                     + svg_text("dg-group-label", g["x"] + 12, g["y"] + 14, g.get("label", ""), "start") + '</g>')

    edges_svg, labels_svg, alt = [], [], []
    for e in layout.get("edges", []):
        a, z = nodes.get(e["from"]), nodes.get(e["to"])
        if not a or not z:
            fail(f"diagram edge {e['from']} -> {e['to']}: unknown node")
        k = e.get("kind", "default")
        if k not in DG_KINDS:
            fail(f"diagram edge kind '{k}' (use {', '.join(DG_KINDS)})")
        d, pts = edge_path(a, z, e)
        edges_svg.append(f'<path class="dg-edge is-{k}" d="{d}" marker-end="url(#{did}-arr-{k})"/>'
                         f'<path class="dg-flow is-{k}" d="{d}"/>')
        if e.get("label"):
            if e.get("label_at"):
                lx, ly = e["label_at"]
            else:
                (px, py), (qx, qy) = pts[-2], pts[-1]
                lx, ly = (px + qx) / 2, py - 16
            labels_svg.append(svg_text(f"dg-edge-label is-{k}", lx, ly, e["label"], line=14))
        alt.append(f'{a["label"]} → {z["label"]}'.replace("\n", " ")
                   + (f' ({e["label"]})'.replace("\n", " ") if e.get("label") else ""))

    nodes_svg = []
    for n in nodes.values():
        k = n.get("kind", "default")
        cx, cy = n["x"] + n["w"] / 2, n["y"] + n["h"] / 2
        has_sub = bool(n.get("sub"))
        lab = svg_text("dg-label", cx, cy - (9 if has_sub else 0), n["label"])
        sub = svg_text("dg-sub", cx, cy + 12, n["sub"], line=13) if has_sub else ""
        nodes_svg.append(f'<g class="dg-node is-{esc(k)}"><rect x="{n["x"]}" y="{n["y"]}" width="{n["w"]}" '
                         f'height="{n["h"]}" rx="10"/>{lab}{sub}</g>')
    parts += edges_svg + nodes_svg + labels_svg

    title = esc(b.get("title", "Diagram"))
    desc = esc(b.get("desc", ""))
    svg = (f'<svg class="dg {cls}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{did}-t {did}-d" '
           f'style="--dg-min:{int(layout.get("min_width", 0))}px">'
           f'<title id="{did}-t">{title}</title><desc id="{did}-d">{desc}</desc>'
           + "".join(parts) + '</svg>')
    return svg, alt


def narrow_layout(b):
    """Merge the optional 'narrow' layout over the wide one, by node id and edge from/to."""
    nar = b["narrow"]
    pos = nar.get("nodes", {})
    nodes = []
    for n in b["nodes"]:
        m = dict(n)
        if n["id"] in pos:
            m.update(dict(zip(("x", "y", "w", "h"), pos[n["id"]])))
        nodes.append(m)
    over = {(e["from"], e["to"]): e for e in nar.get("edges", [])}
    edges = []
    for e in b.get("edges", []):
        m = {k: v for k, v in e.items() if k in ("from", "to", "kind", "label")}
        m.update(over.get((e["from"], e["to"]), {}))
        edges.append(m)
    return {"width": nar["width"], "height": nar["height"], "nodes": nodes, "edges": edges,
            "groups": nar.get("groups", [])}


def b_diagram(b, ids):
    did = ids(b.get("id", "diagram"))
    wide = dict(b, min_width=b.get("min_width", 760))
    svg, alt = diagram_svg(b, wide, did, "dg-wide")
    has_narrow = bool(b.get("narrow"))
    if has_narrow:
        svg2, _ = diagram_svg(b, narrow_layout(b), did + "-n", "dg-narrow")
        svg += svg2
    title = esc(b.get("title", "Diagram"))
    alt_items = b.get("text_alternative") or alt
    legend = ""
    if b.get("legend"):
        legend = '<ul class="dg-legend">' + "".join(
            f'<li><span class="dg-key is-{esc(k)}" aria-hidden="true"></span>{esc(t)}</li>' for k, t in b["legend"]) + '</ul>'
    if has_narrow:
        scroll = f'<div class="cs-diagram-scroll">{svg}</div>'
    else:
        scroll = (f'<div class="cs-diagram-scroll" tabindex="0" role="group" '
                  f'aria-label="{title} (scrolls sideways on small screens)">{svg}</div>')
    return (f'<figure class="cs-diagram{" has-narrow" if has_narrow else ""}" id="{did}" data-diagram data-reveal>'
            f'{scroll}{legend}'
            '<details class="cs-diagram-alt"><summary>Read the diagram as a list</summary><ol>'
            + "".join(f"<li>{esc(t)}</li>" for t in alt_items) + '</ol></details>'
            f'{caption(b.get("caption"))}</figure>')


def b_html(b, ids):
    return need(b, "html", "html")


BLOCKS = {
    "prose": b_prose,
    "stats": b_stats,
    "annotated": b_annotated,
    "chaptered": b_chaptered,
    "compare-sync": b_compare_sync,
    "before-after": b_before_after,
    "demo": b_demo,
    "frame": b_frame,
    "frames": b_frames,
    "ai": b_ai,
    "timeline": b_timeline,
    "diagram": b_diagram,
    "html": b_html,
    "points": b_points,
}


def build_block(b, ids):
    t = b.get("type")
    if t not in BLOCKS:
        fail(f"unknown block type '{t}' (known: {', '.join(BLOCKS)})")
    out = BLOCKS[t](b, ids)
    if b.get("usage"):
        out = f'<p class="cs-usage"><span>{esc(b["usage"])}</span></p>\n' + out
    return out


# ---------------------------------------------------------------- page

def build_secnav(sections):
    links = "".join(
        f'<li><a href="#{esc(s["id"])}">{esc(s.get("nav") or s["title"])}</a></li>' for s in sections)
    return ('  <nav class="cs-secnav" aria-label="On this page" data-secnav>\n'
            f'    <div class="wrap"><ol class="cs-secnav-list">{links}</ol></div>\n'
            '  </nav>')


def build_sections(page, ids):
    out = []
    for i, s in enumerate(page.get("sections", [])):
        need(s, "id", f"section {i + 1}")
        need(s, "title", f"section {s['id']}")
        ids(s["id"])
        out.append(f'  <section class="section cs-section" id="{esc(s["id"])}" data-chapter="{esc(s.get("nav") or s["title"])}">')
        out.append('    <div class="wrap">')
        out.append('      <div class="section-head cs-section-head">')
        out.append('        <div class="head-group">')
        if s.get("label"):
            out.append(f'          <p class="label">{esc(s["label"])}</p>')
        out.append(f'          <h2 class="cs-h2">{esc(s["title"])}</h2>')
        out.append('        </div>')
        out.append('      </div>')
        if s.get("intro"):
            out.append(f'      <p class="prose cs-intro">{inline(s["intro"])}</p>')
        out.append('      <div class="cs-blocks cs-blocks-grid">' if s.get("grid") else '      <div class="cs-blocks">')
        for b in s.get("blocks", []):
            out.append(build_block(b, ids))
        out.append('      </div>')
        out.append('    </div>')
        out.append('  </section>')
    return "\n".join(out)


# Reading order for Previous / Next: the order of the home page.
ORDER = ["tft-lab", "soul-esmeralda", "xueban", "lexa", "umbral", "tft-set", "how-i-direct-ai",
         "beyond-the-health-bar", "play.html", "infinite-runner", "enemy-design",
         "uniformity-rpg", "genre-hybridization", "ravenswatch-analysis"]


def pitch_media(m):
    if m.get("video") and not is_pending(m["video"]):
        poster = esc(url(need(m, "poster", "pitch.media")))
        label = esc(m.get("alt", "Demo loop"))
        inner = (f'<video class="cs-media cs-loop" data-hero-video muted loop playsinline preload="none" '
                 f'poster="{poster}" aria-label="{label}">'
                 f'<source data-src="{esc(url(m["video"]))}" type="video/mp4"></video>'
                 '<button class="cs-loop-toggle" type="button" data-video-toggle hidden aria-pressed="false">'
                 '<span class="cs-loop-ico" aria-hidden="true"></span><span class="cs-loop-txt">Pause</span></button>')
    else:
        inner = media_html(m, "pitch.media")
    return (f'<figure class="cs-pitch-media" data-reveal>{frame(m.get("frame", "browser"), inner, m)}'
            f'{caption(m.get("caption"))}</figure>')


def build_pitch(page):
    """The 30-second version: what it is, why it is worth a look, the strengths."""
    p = page.get("pitch")
    if not p:
        return ""
    out = ['  <section class="section cs-pitch" id="at-a-glance" data-chapter="At a glance">', '    <div class="wrap">']
    out.append(f'      <p class="label">{esc(p.get("kicker", "At a glance"))}</p>')
    out.append(f'      <h2 class="cs-pitch-head">{inline(need(p, "headline", "pitch"))}</h2>')
    cls = "cs-pitch-grid" + ((" has-media-wide" if p["media"].get("wide") else " has-media") if p.get("media") else "")
    out.append(f'      <div class="{cls}">')
    out.append('        <div class="prose cs-pitch-text">' + "".join(f"<p>{inline(x)}</p>" for x in p.get("paragraphs", [])) + '</div>')
    if p.get("media"):
        out.append("        " + pitch_media(p["media"]))
    out.append('      </div>')
    if p.get("strengths"):
        out.append(f'      <h3 class="cs-mono-label cs-strengths-label">{esc(p.get("strengths_label", "What makes it stand out"))}</h3>')
        out.append('      <ol class="cs-strengths">')
        for i, st in enumerate(p["strengths"], 1):
            out.append(f'        <li class="cs-strength" data-reveal style="--d:{(i-1)*70}ms">'
                       f'<span class="cs-strength-num num" aria-hidden="true">{i:02d}</span>'
                       f'<span class="cs-strength-title">{esc(need(st, "title", "strength"))}</span>'
                       f'<span class="cs-strength-text">{inline(st.get("text", ""))}</span></li>')
        out.append('      </ol>')
    out.append('    </div>')
    out.append('  </section>')
    return "\n".join(out)


def build_more_toggle(page):
    secs = page.get("sections", [])
    if not page.get("pitch") or not secs:
        return ""
    m = page.get("more", {})
    names = " · ".join(esc(s.get("nav") or s["title"]) for s in secs)
    mins = f'<span class="cs-more-time">{int(m["minutes"])} min read</span>' if m.get("minutes") else ""
    return ('  <div class="wrap cs-more-bar" data-more-bar hidden>\n'
            '    <button class="cs-more-btn" type="button" aria-expanded="false" aria-controls="full-story" data-more-toggle>'
            f'<span class="cs-more-main"><span class="cs-more-label">{esc(m.get("label", "See the full case study"))}</span>{mins}</span>'
            '<span class="cs-more-ico" aria-hidden="true"></span></button>\n'
            f'    <p class="cs-more-list"><span class="sr-only">Inside: </span>{names}</p>\n'
            '  </div>')


def more_open(page):
    # Visible without JS; components.js collapses it behind the button.
    return '  <div class="cs-more" id="full-story" data-more>' if page.get("pitch") else ""


def more_close(page):
    if not page.get("pitch"):
        return ""
    return ('  <div class="wrap cs-more-end"><button class="btn" type="button" data-more-collapse hidden>'
            '<span>↑ Back to the summary</span></button></div>\n  </div>')


def find_project(slug):
    """A neighbour for the 'Next project' footer: a case study or a ring page."""
    p = CONTENT / f"{slug}.json"
    if p.exists():
        d = json.loads(p.read_text(encoding="utf-8"))
        lead = re.sub(r"\*\*|`", "", d["hero"]["one_liner"])
        lead = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", lead)
        return {"title": d["hero"].get("title") or d["title"], "lead": lead,
                "href": f"{slug}.html", "slug": slug, "disciplines": d["hero"].get("stack", [])[:3]}
    for q in base.ring():
        if q["slug"] == slug or q["page"] == slug:
            href = "../play.html" if q["page"] == "play.html" else q["page"]
            return {"title": q["title"], "lead": q["lead"], "href": href, "slug": q["slug"],
                    "disciplines": q["disciplines"][:3]}
    fail(f"next project '{slug}' not found in content/work/ or the existing ring")


def neighbour_card(q, go, d=0):
    cover = ROOT / "docs" / "files" / "covers" / f"{q['slug']}.webp"
    if cover.exists():
        plate = f'<img src="../files/covers/{q["slug"]}.webp" alt="" loading="lazy" decoding="async">'
    else:
        plate = f'<canvas data-plate="{esc(q["slug"])}" aria-hidden="true"></canvas>'
    discs = "".join(f'<span class="disc">{esc(x)}</span>' for x in q["disciplines"][:2])
    lead = q["lead"] if len(q["lead"]) <= 130 else q["lead"][:127].rsplit(" ", 1)[0] + "…"
    return f"""        <a class="panel work-card" href="{esc(q['href'])}" data-reveal style="--d:{d}ms">
          <span class="work-plate">{plate}</span>
          <span class="work-body">
            <span class="disc-row">{discs}</span>
            <h3>{esc(q['title'])}</h3>
            <p>{esc(lead)}</p>
            <span class="work-go">{go}</span>
          </span>
        </a>"""


def build_next(page):
    """Previous and next piece of work, in home-page order (wrapping)."""
    slug = page["slug"]
    if slug in ORDER:
        i = ORDER.index(slug)
        picks = [(find_project(ORDER[(i - 1) % len(ORDER)]), "← Previous"),
                 (find_project(ORDER[(i + 1) % len(ORDER)]), "Next →")]
    else:
        nxt = page.get("next")
        if not nxt:
            return ""
        picks = [(find_project(nxt["slug"] if isinstance(nxt, dict) else nxt), "Next →")]
    cards = "\n".join(neighbour_card(q, go, k * 80) for k, (q, go) in enumerate(picks))
    return f"""  <section class="section cs-next-wrap" aria-label="More work">
    <div class="wrap">
      <div class="section-head">
        <div class="head-group">
          <p class="label">Keep going</p>
          <h2 class="cs-h2">More work</h2>
        </div>
      </div>
      <div class="work-grid cs-neighbours">
{cards}
      </div>
    </div>
  </section>
"""


def validate(page, src):
    for k in ("slug", "title", "hero"):
        need(page, k, src)
    need(page["hero"], "one_liner", f"{src} hero")
    if not re.fullmatch(r"_?[a-z0-9-]+", page["slug"]):
        fail(f"{src}: slug must be lowercase letters, digits and dashes")
    if pathlib.Path(src).stem != page["slug"]:
        fail(f"{src}: file name must match slug '{page['slug']}'")
    if page["slug"] in {p["slug"] for p in base.PROJECTS}:
        fail(f"{src}: slug '{page['slug']}' belongs to a page build_work_pages.py owns")


def build_page(path):
    page = json.loads(path.read_text(encoding="utf-8"))
    validate(page, str(path.name))
    ids = Ids()
    for reserved in ("top", "contact", "at-a-glance", "full-story"):
        ids(reserved)
    parts = [
        build_head(page),
        build_hero(page),
        build_pitch(page),
        build_more_toggle(page),
        more_open(page),
        build_secnav(page.get("sections", [])) if len(page.get("sections", [])) > 1 else "",
        build_sections(page, ids),
        more_close(page),
        build_next(page),
        build_foot(page),
    ]
    out = "\n".join(p for p in parts if p)
    (OUT / f"{page['slug']}.html").write_text(out, encoding="utf-8")
    print(f"  wrote work/{page['slug']}.html")


def main(argv):
    OUT.mkdir(parents=True, exist_ok=True)
    files = sorted(CONTENT.glob("*.json"))
    if argv:
        files = [CONTENT / f"{a}.json" for a in argv]
    if not files:
        print("no case studies in content/work/")
    for f in files:
        if not f.exists():
            fail(f"{f} does not exist")
        build_page(f)


if __name__ == "__main__":
    main(sys.argv[1:])
