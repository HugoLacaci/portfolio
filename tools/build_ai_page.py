"""Build content/work/how-i-direct-ai.json from the five case studies.

Quotes and mistakes are copied from each project's own JSON so they stay
verbatim and already sit in planning/extractos/ for approval."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CW = ROOT / "content" / "work"
SLUGS = ["tft-lab", "soul-esmeralda", "xueban", "lexa", "torre-sin-cima"]
NAMES = {"tft-lab": "TFT Lab", "soul-esmeralda": "Soul Esmeralda", "xueban": "Xuébàn",
         "lexa": "Lexa", "torre-sin-cima": "La Torre sin Cima"}


def find_ai(o):
    if isinstance(o, dict):
        if o.get("type") == "ai":
            return o
        for v in o.values():
            r = find_ai(v)
            if r:
                return r
    elif isinstance(o, list):
        for v in o:
            r = find_ai(v)
            if r:
                return r
    return None


ai = {s: find_ai(json.load(open(CW / f"{s}.json", encoding="utf8"))) for s in SLUGS}


def excerpt(slug, needle):
    for e in ai[slug].get("excerpts", []):
        if needle in e["quote"]:
            e = dict(e)
            e["source"] = f'{NAMES[slug]} · {e["source"]}'
            # Markdown emphasis in the source file is formatting, not words.
            e["quote"] = e["quote"].replace("**", "")
            # Notes that point at blocks of the original page get a link instead.
            if "below" in e.get("note", ""):
                e["note"] = (e["note"].split(" (see")[0].rstrip(".") +
                             f". The full story is in the [{NAMES[slug]} case study]({slug}.html#ai).")
            return e
    raise SystemExit(f"excerpt not found in {slug}: {needle}")


def mistake(slug, i=0):
    m = dict(ai[slug]["mistakes"][i])
    m["what"] = f'{NAMES[slug]}: {m["what"]}'
    return m


page = {
    "slug": "how-i-direct-ai",
    "title": "How I direct AI",
    "description": "The method behind every product in this portfolio: specs, permanent rules, phases with exit criteria, and reviews. I decide and check; the model writes the code.",
    "hero": {
        "eyebrow": "Method · Five products, one way of working",
        "title": "How I direct AI",
        "one_liner": "I don't sell \"the AI made it\". I write the spec, set the rules, split the work into phases that can fail, and check what comes back. The model writes the code; the decisions and the review are mine.",
        "role": "Design, technical direction and AI direction. Code written by Claude Code under my specs and review.",
        "facts": [["Tool", "Claude Code"], ["Projects", "TFT Lab, Soul Esmeralda, Xuébàn, Lexa, La Torre sin Cima"]],
        "links": [{"kind": "live", "href": "../index.html#work", "label": "See the projects"}],
    },
    "sections": [
        {
            "id": "short", "title": "The short version",
            "blocks": [{"type": "prose", "paragraphs": [
                "Every project here started as a document, not a chat. I describe what the product is for, who uses it and what it must never do. Then I turn that into rules the model reads at the start of every session, and into phases that end with something I can test.",
                "The model is fast and confident, and it is wrong in ways that look right. So the method is built around one idea: **nothing counts as done until a check I trust says so.** That check is a test, a validator, a build, an emulator run or my own eyes on the screen.",
            ]}],
        },
        {
            "id": "system", "title": "The system",
            "blocks": [{
                "type": "ai",
                "title": "Four moves, the same in every project",
                "intro": "The details change with the project. The shape does not.",
                "steps": [
                    {"name": "Spec", "text": "One document is the source of truth: the goal, the user, the rules of the game or product, and what is out of scope. If the code and the spec disagree, the spec wins until I change it."},
                    {"name": "Permanent rules", "text": "A `CLAUDE.md` (or a plan and a policy) the model reads every session: how much it may decide alone, what it must never do, how to save tokens, which files not to read."},
                    {"name": "Phases with exit criteria", "text": "Small phases that close on a build, a test run or a stop for me to try it. A phase is done when its check passes, not when the model says so."},
                    {"name": "Review and audit", "text": "I read the diff, play or use the result, and for design work I ask for an audit that has to argue against itself. What fails goes back as a correction, and the rule that would have prevented it goes into the permanent rules."},
                ],
                "excerpts": [
                    excerpt("soul-esmeralda", "preguntar solo lo irreversible"),
                    excerpt("torre-sin-cima", "Rebut your own findings"),
                    excerpt("tft-lab", "the DATA must still ship"),
                    excerpt("lexa", "NUNCA"),
                    excerpt("xueban", "Carga cognitiva"),
                ],
                "mistakes": [mistake("tft-lab"), mistake("soul-esmeralda"), mistake("lexa")],
            }],
        },
        {
            "id": "rules", "title": "Rules I carry from project to project",
            "blocks": [{"type": "prose", "paragraphs": [
                "**Ask only about what can't be undone.** The model decides and logs everything reversible. Deleting data, publishing, spending money or touching a legal line comes back to me. ([Soul Esmeralda](soul-esmeralda.html#ai))",
                "**Never state what you didn't read.** Figures on a page point to a file or a commit, and an analysis agent may only claim what a tool returned. ([TFT Lab](tft-lab.html#ai))",
                "**A gate that can fail.** Validation, tests and builds sit between the model and the live site. When the data changes under us, the gate stops the change, not the visitor. ([TFT Lab](tft-lab.html#built))",
                "**Stop and let me try it.** Phases end on a pause where I use the thing myself before the next one starts. ([Lexa](lexa.html#ai))",
                "**Criticism with teeth.** Audits are briefed with what a failed report looks like, and the model has to argue against its own findings before keeping them. ([La Torre sin Cima](torre-sin-cima.html#ai))",
                "**Start from the user, not the feature list.** The first prompt of a learning product is about how people learn. ([Xuébàn](xueban.html#ai))",
            ]}],
        },
        {
            "id": "mine", "title": "What stays with me",
            "blocks": [{"type": "prose", "paragraphs": [
                "What the product is for and who it is for. The design decisions and what I leave out. The legal and privacy lines: no ROMs, no scraping, no personal data in public repos. The final look and feel. And the review: if I can't check it, it doesn't ship.",
                "What I hand over is the typing: the code, the boilerplate, the first draft of a test, the first pass of an audit. That is where the speed comes from, and why five products fit in a few months.",
            ]}],
        },
    ],
    "next": "tft-lab",
}

out = CW / "how-i-direct-ai.json"
json.dump(page, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=2)
print("wrote", out)
