#!/usr/bin/env python3
"""Tokens, minutes and dollars of a native session and its workflow agents, from their transcripts, at list price.
usage: cost.py <session transcript .jsonl> [--until <ISO UTC time>]"""
import json, glob, os, sys
from datetime import datetime
# $/MTok: input, 5m cache write, 1h cache write, cache read, output
# platform.claude.com/docs/en/about-claude/pricing, read 2026-12-15
PRICE = {'claude-opus-5-5': (4, 5, 8, .20, 20), 'claude-sonnet-5-5': (2, 2.5, 4, .10, 10)}
main = sys.argv[1]
until = sys.argv[sys.argv.index('--until') + 1] if '--until' in sys.argv else '9'

def read(path):
    """one usage per message id (a message is written once per content block, with the same usage), the last one"""
    msgs, first, last, limits = {}, None, None, 0
    for line in open(path):
        o = json.loads(line)
        t = o.get('timestamp')
        if not t or t > until: continue
        first, last = first or t, t
        if o.get('type') != 'assistant': continue
        if o.get('isApiErrorMessage'): limits += 1
        u, model = o['message'].get('usage'), o['message'].get('model')
        if u and model != '<synthetic>': msgs[o['message']['id']] = (t, model, u)
    return msgs, first, last, limits

def add(msgs):
    tok, usd, models = [0] * 5, 0, set()
    for _, model, u in msgs:
        c = u.get('cache_creation') or {}
        h = c.get('ephemeral_1h_input_tokens', 0)
        n = (u['input_tokens'], u.get('cache_creation_input_tokens', 0) - h, h, u.get('cache_read_input_tokens', 0), u['output_tokens'])
        if u.get('speed') == 'fast' or u.get('inference_geo') == 'us': print('NOT STANDARD PRICE', model, file=sys.stderr)
        tok = [a + b for a, b in zip(tok, n)]
        usd += sum(a * b for a, b in zip(n, PRICE[model])) / 1e6
        models.add(model.replace('claude-', ''))
    return tok, usd, models

iso = lambda t: datetime.fromisoformat(t.replace('Z', '+00:00'))
print('who | model | calls | input | write 5m | write 1h | cache read | output | all tokens | minutes | $ | api errors')
total, gtok = 0, 0
def row(who, msgs, mins, errs=0):
    global total, gtok
    tok, usd, models = add(msgs)
    total += usd; gtok += sum(tok)
    print(' | '.join([who, '+'.join(sorted(models)), str(len(msgs)), *(f'{n:,}' for n in tok), f'{sum(tok):,}', f'{mins:.1f}', f'{usd:.2f}', str(errs)]))
for wf in sorted(glob.glob(main[:-6] + '/subagents/workflows/wf_*'), key=os.path.getctime):
    for f in sorted(glob.glob(wf + '/agent-*.jsonl'), key=lambda p: read(p)[1] or '9'):
        msgs, a, b, errs = read(f)
        if not msgs: continue
        who = json.load(open(f[:-6] + '.meta.json')).get('description', os.path.basename(f))
        row(os.path.basename(wf)[:11] + ' ' + who, msgs.values(), (iso(b) - iso(a)).total_seconds() / 60, errs)
m, a, b, errs = read(main)
row('main session', m.values(), (iso(b) - iso(a)).total_seconds() / 60, errs)
print(f'total: {gtok:,} tokens, ${total:.2f}')
