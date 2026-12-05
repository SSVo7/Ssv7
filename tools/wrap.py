#!/usr/bin/env python3
"""Wrap an artifact fragment (title + style + body, no <html>) into a full page for local viewing.
Usage: python3 tools/wrap.py artifacts/letters-generator.html > /tmp/letters.html"""
import sys
src = open(sys.argv[1], encoding='utf-8').read()
sys.stdout.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
                 '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'
                 + src + '</body></html>')
