/* @ds-bundle: {"format":4,"namespace":"Chatnow","components":[{"name":"Button"},{"name":"IconButton"},{"name":"NavBar"},{"name":"SectionHeading"},{"name":"TextField"},{"name":"TextArea"},{"name":"SelectRow"},{"name":"ToggleRow"},{"name":"HelperText"},{"name":"SearchPreview"},{"name":"Toast"},{"name":"Dialog"},{"name":"Tabs"},{"name":"List"},{"name":"Avatar"},{"name":"Badge"},{"name":"Slider"},{"name":"SegmentedControl"},{"name":"EmptyState"},{"name":"SearchField"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"Stepper"},{"name":"ProgressBar"},{"name":"Menu"},{"name":"BottomSheet"},{"name":"Tooltip"},{"name":"Skeleton"}]} */
(function () {
  var R = window.React, h = R.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  var S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  var ICONS = {
      "close": "M4 4l12 12M16 4L4 16",
      "plus": "M10 3v14M3 10h14",
      "check": "M4 10.5l4 4 8-9",
      "share": "M10 13V3M6 7l4-4 4 4M4 11v5h12v-5",
      "upload": "M10 14V4M6 8l4-4 4 4M4 17h12",
      "more": "M4 10h.01M10 10h.01M16 10h.01",
      "chevron": "M7 4l6 6-6 6",
      "updown": "M4 8l5-5 5 5M4 14l5 5 5-5",
      "info": "M10 9v5M10 6h.01",
      "alert": "M10 5v6M10 14.5h.01",
      "search": "M9 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14 14l3.5 3.5",
      "minus": "M3 10h14",
      "arrow-left": "M16 10H4M9 5l-5 5 5 5",
      "arrow-right": "M4 10h12M11 5l5 5-5 5",
      "arrow-up": "M10 16V4M5 9l5-5 5 5",
      "arrow-down": "M10 4v12M5 11l5 5 5-5",
      "chevron-left": "M13 4l-6 6 6 6",
      "chevron-down": "M4 7l6 6 6-6",
      "chevron-up": "M4 13l6-6 6 6",
      "home": "M3 9l7-6 7 6M5 8v9h10V8",
      "settings": "M3 6h9M16 6h1M3 14h1M8 14h9M14 4v4M6 12v4",
      "user": "M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c0-3 2.7-5 6-5s6 2 6 5",
      "bell": "M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13zM8.5 18h3",
      "trash": "M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11",
      "edit": "M13 3l4 4L7 17H3v-4zM11 5l4 4",
      "copy": "M7 7h9v10H7zM4 13V3h9",
      "link": "M8.5 11.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1",
      "lock": "M5 9h10v8H5zM7 9V6a3 3 0 0 1 6 0v3",
      "eye": "M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6zM10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
      "calendar": "M3 5h14v12H3zM3 9h14M7 3v4M13 3v4",
      "clock": "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4l3 2",
      "download": "M10 3v10M6 9l4 4 4-4M4 17h12",
      "refresh": "M16 10a6 6 0 1 1-2-4.5M16 3v4h-4",
      "filter": "M3 4h14l-5 7v5l-4-2v-3z",
      "menu": "M3 5h14M3 10h14M3 15h14",
      "star": "M10 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.3l5-.7z",
      "heart": "M10 17S3 12.5 3 8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 4.5-7 9-7 9z",
      "help": "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM8 8a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.8M10 14.5h.01",
      "globe": "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM3 10h14M10 3c2.5 2.5 2.5 11.5 0 14M10 3c-2.5 2.5-2.5 11.5 0 14",
      "image": "M3 4h14v12H3zM3 14l4-4 4 4 2-2 4 4M13 8h.01"
  };
  function Icon(p) {
    var size = p.size || 20;
    return h('svg', Object.assign({ width: size, height: size, viewBox: '0 0 20 20', 'aria-hidden': 'true', className: p.className, style: p.style }, S), h('path', { d: ICONS[p.name] }));
  }

  function Button(p) {
    return h('button', { type: p.type || 'button', className: cx('cn-btn', p.variant === 'secondary' && 'cn-btn-secondary', p.className), disabled: p.disabled, onClick: p.onClick }, p.children);
  }
  function IconButton(p) {
    return h('button', { type: 'button', className: cx('cn-icon-btn', p.className), 'aria-label': p.label || 'Close', onClick: p.onClick }, h(Icon, { name: p.icon || 'close' }));
  }
  function NavBar(p) {
    return h('header', { className: cx('cn-nav', p.className) },
      h(IconButton, { label: p.closeLabel || 'Close', onClick: p.onClose }),
      h('h1', { className: 'cn-nav-title' }, p.title),
      h(Button, { onClick: p.onSave }, p.saveLabel || 'Save'));
  }
  function SectionHeading(p) { return h('h2', { className: cx('cn-section', p.className) }, p.children); }
  function HelperText(p) { return h('p', { className: cx('cn-helper', p.className) }, p.children); }

  function TextField(p) {
    var eid = (p.id || 'cn-field') + '-err';
    return h(R.Fragment, null,
      h('input', { id: p.id, className: cx('cn-field', p.error && 'is-error', p.className), type: p.type || 'text', value: p.value, placeholder: p.placeholder,
        'aria-label': p.label || p.placeholder, 'aria-invalid': p.error ? 'true' : undefined, 'aria-describedby': p.error ? eid : undefined, onChange: p.onChange, disabled: p.disabled }),
      p.error ? h('p', { id: eid, role: 'alert', className: 'cn-error' }, h(Icon, { name: 'alert', size: 16 }), p.error) : null);
  }
  function TextArea(p) {
    return h('textarea', { id: p.id, className: cx('cn-field cn-textarea', p.className), value: p.value, placeholder: p.placeholder,
      'aria-label': p.label || p.placeholder, onChange: p.onChange, disabled: p.disabled });
  }
  function SelectRow(p) {
    return h('button', { type: 'button', className: cx('cn-row cn-select', p.className), onClick: p.onClick },
      h('span', { className: 'cn-row-label' }, p.label),
      h('span', { className: 'cn-select-value' }, p.value, h(Icon, { name: 'updown', size: 18 })));
  }
  function ToggleRow(p) {
    return h('div', { className: cx('cn-row', p.className) },
      h('span', { className: 'cn-row-label' }, p.label),
      h('button', { type: 'button', role: 'switch', id: p.id, 'aria-checked': !!p.checked, 'aria-label': p.label,
        className: cx('cn-switch', p.checked && 'is-on'), onClick: function () { if (p.onChange) p.onChange(!p.checked); } },
        h('span', { className: 'cn-knob' })));
  }
  function SearchPreview(p) {
    return h('div', { className: cx('cn-serp', p.className) },
      h('div', { className: 'cn-serp-title' }, p.title || 'Project Title'),
      h('div', { className: 'cn-serp-url' }, p.url || 'your-app.chatnow.xyz'),
      h('div', { className: 'cn-serp-desc' }, p.description || 'Your project description will go here'));
  }

  var STATUS_ICON = { success: 'check', danger: 'alert', warning: 'alert', info: 'info' };
  var STATUS_WORD = { success: 'Success', danger: 'Error', warning: 'Warning', info: 'Info' };
  function Toast(p) {
    var s = p.status || 'info';
    return h('div', { role: s === 'danger' ? 'alert' : 'status', className: cx('cn-toast', p.className) },
      h('span', { className: cx('cn-toast-icon', 's-' + s) }, h(Icon, { name: STATUS_ICON[s], size: 18 })),
      h('div', { className: 'cn-toast-body' }, h('div', { className: 'cn-toast-title' }, p.title || STATUS_WORD[s]), p.children ? h('div', { className: 'cn-toast-text' }, p.children) : null),
      p.onClose ? h(IconButton, { label: 'Dismiss', onClick: p.onClose, className: 'cn-icon-btn-sm' }) : null);
  }
  function useEscape(onClose) {
    R.useEffect(function () {
      if (!onClose) return;
      function k(e) { if (e.key === 'Escape') onClose(); }
      document.addEventListener('keydown', k);
      return function () { document.removeEventListener('keydown', k); };
    }, [onClose]);
  }
  function Dialog(p) {
    var id = p.id || 'cn-dialog';
    useEscape(p.onClose);
    return h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id + '-t', className: cx('cn-dialog', p.className) },
      h('h2', { id: id + '-t', className: 'cn-dialog-title' }, p.title),
      h('div', { className: 'cn-dialog-text' }, p.children),
      h('div', { className: 'cn-dialog-actions' },
        p.secondaryLabel ? h(Button, { variant: 'secondary', onClick: p.onSecondary }, p.secondaryLabel) : null,
        h(Button, { onClick: p.onPrimary }, p.primaryLabel || 'OK')));
  }
  function Tabs(p) {
    return h('div', { role: 'tablist', className: cx('cn-tabs', p.className) }, p.tabs.map(function (t) {
      return h('button', { key: t.id, type: 'button', role: 'tab', 'aria-selected': p.value === t.id, className: cx('cn-tab', p.value === t.id && 'is-sel'), onClick: function () { if (p.onChange) p.onChange(t.id); } }, t.label);
    }));
  }
  function List(p) { return h('div', { role: 'list', className: cx('cn-list', p.className) }, p.children); }
  function ListItem(p) {
    var inner = [h('span', { key: 'l', className: 'cn-li-main' }, h('span', { className: 'cn-li-title' }, p.title), p.subtitle ? h('span', { className: 'cn-li-sub' }, p.subtitle) : null),
      p.trailing ? h('span', { key: 't', className: 'cn-li-trail' }, p.trailing) : null, p.onClick ? h(Icon, { key: 'c', name: 'chevron', size: 18, className: 'cn-li-chev' }) : null];
    return p.onClick ? h('button', { type: 'button', role: 'listitem', className: 'cn-li', onClick: p.onClick }, inner) : h('div', { role: 'listitem', className: 'cn-li' }, inner);
  }
  List.Item = ListItem;
  function Avatar(p) {
    var parts = String(p.name || '?').trim().split(/\s+/);
    var ini = (parts[0][0] || '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
    var s = p.size || 40;
    return h('span', { className: cx('cn-avatar', p.className), role: 'img', 'aria-label': p.name, style: { width: s, height: s, fontSize: Math.round(s * 0.4) } }, p.src ? h('img', { src: p.src, alt: '' }) : ini.toUpperCase());
  }
  function Badge(p) {
    return h('span', { className: cx('cn-badge', p.status ? 's-' + p.status : 's-neutral', p.className) }, p.children);
  }
  function Slider(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, v = p.value == null ? min : p.value;
    return h('input', { id: p.id, type: 'range', className: cx('cn-slider', p.className), min: min, max: max, step: p.step || 1, value: v, 'aria-label': p.label,
      style: { '--pct': ((v - min) / (max - min) * 100) + '%' }, onChange: p.onChange });
  }
  function SegmentedControl(p) {
    return h('div', { role: 'radiogroup', className: cx('cn-seg', p.className) }, p.options.map(function (o) {
      return h('button', { key: o.id, type: 'button', role: 'radio', 'aria-checked': p.value === o.id, className: cx('cn-seg-opt', p.value === o.id && 'is-sel'), onClick: function () { if (p.onChange) p.onChange(o.id); } }, o.label);
    }));
  }
  function EmptyState(p) {
    return h('div', { className: cx('cn-empty', p.className) }, h('h2', { className: 'cn-empty-title' }, p.title), p.description ? h('p', { className: 'cn-helper' }, p.description) : null, p.action || null);
  }


  function SearchField(p) {
    return h('div', { className: cx('cn-row cn-search', p.className) },
      h(Icon, { name: 'search', size: 20, className: 'cn-search-ico' }),
      h('input', { id: p.id, className: 'cn-search-input', type: 'search', value: p.value, placeholder: p.placeholder || 'Search', 'aria-label': p.label || p.placeholder || 'Search', onChange: p.onChange }),
      p.value && p.onClear ? h('button', { type: 'button', className: 'cn-search-clear', 'aria-label': 'Clear', onClick: p.onClear }, h(Icon, { name: 'close', size: 16 })) : null);
  }
  function Checkbox(p) {
    return h('button', { type: 'button', role: 'checkbox', id: p.id, 'aria-checked': !!p.checked, className: cx('cn-check', p.className), onClick: function () { if (p.onChange) p.onChange(!p.checked); } },
      h('span', { className: cx('cn-box', p.checked && 'is-on') }, p.checked ? h(Icon, { name: 'check', size: 16 }) : null),
      h('span', { className: 'cn-check-label' }, p.label));
  }
  function RadioGroup(p) {
    function key(e, i) {
      var n = p.options.length, d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var j = (i + d + n) % n; if (p.onChange) p.onChange(p.options[j].id);
      var sib = e.currentTarget.parentNode.children[j]; if (sib) sib.focus();
    }
    return h('div', { role: 'radiogroup', 'aria-label': p.label, className: cx('cn-radios', p.className) }, p.options.map(function (o, i) {
      var on = p.value === o.id;
      return h('button', { key: o.id, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on || (p.value == null && i === 0) ? 0 : -1,
        className: 'cn-check', onKeyDown: function (e) { key(e, i); }, onClick: function () { if (p.onChange) p.onChange(o.id); } },
        h('span', { className: cx('cn-circle', on && 'is-on') }, on ? h('span', { className: 'cn-dot' }) : null),
        h('span', { className: 'cn-check-label' }, o.label));
    }));
  }
  function Stepper(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 99 : p.max, v = p.value;
    function set(n) { if (n >= min && n <= max && p.onChange) p.onChange(n); }
    return h('div', { role: 'group', 'aria-label': p.label, className: cx('cn-row cn-stepper', p.className) },
      h('span', { className: 'cn-row-label' }, p.label),
      h('span', { className: 'cn-stepper-ctl' },
        h(IconButton, { icon: 'minus', label: 'Decrease ' + p.label, onClick: function () { set(v - 1); }, className: 'cn-icon-btn-sm' }),
        h('output', { className: 'cn-stepper-val', 'aria-live': 'polite' }, v),
        h(IconButton, { icon: 'plus', label: 'Increase ' + p.label, onClick: function () { set(v + 1); }, className: 'cn-icon-btn-sm' })));
  }
  function ProgressBar(p) {
    var v = Math.max(0, Math.min(100, p.value || 0));
    return h('div', { className: cx('cn-progress-wrap', p.className) },
      p.label ? h('div', { className: 'cn-progress-head' }, h('span', null, p.label), h('span', { className: 'cn-helper' }, Math.round(v) + '%')) : null,
      h('div', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': v, 'aria-label': p.label || 'Progress', className: 'cn-progress' }, h('div', { className: 'cn-progress-fill', style: { width: v + '%' } })));
  }
  function Menu(p) {
    var ref = R.useRef(null);
    useEscape(p.onClose);
    R.useEffect(function () { if (ref.current && p.autoFocus !== false) { var f = ref.current.querySelector('button'); if (f) f.focus(); } }, []);
    function key(e) {
      var items = Array.prototype.slice.call(ref.current.querySelectorAll('button')), i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    }
    return h('div', { role: 'menu', ref: ref, 'aria-label': p.label, className: cx('cn-menu', p.className), onKeyDown: key }, p.items.map(function (it) {
      return h('button', { key: it.id, type: 'button', role: 'menuitem', className: 'cn-menu-item', onClick: function () { if (p.onSelect) p.onSelect(it.id); } },
        it.icon ? h(Icon, { name: it.icon, size: 20 }) : null, h('span', null, it.label));
    }));
  }
  function BottomSheet(p) {
    var id = p.id || 'cn-sheet-t';
    useEscape(p.onClose);
    return h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id, className: cx('cn-bsheet', p.className) },
      h('div', { className: 'cn-grabber', 'aria-hidden': 'true' }),
      h('div', { className: 'cn-bsheet-head' }, h('h2', { id: id, className: 'cn-section' }, p.title), p.onClose ? h(IconButton, { label: 'Close', onClick: p.onClose, className: 'cn-icon-btn-sm' }) : null),
      h('div', { className: 'cn-bsheet-body' }, p.children));
  }
  function Tooltip(p) {
    var s = R.useState(false), id = p.id || 'cn-tip';
    return h('span', { className: 'cn-tip-wrap', onMouseEnter: function () { s[1](true); }, onMouseLeave: function () { s[1](false); }, onFocus: function () { s[1](true); }, onBlur: function () { s[1](false); },
      onKeyDown: function (e) { if (e.key === 'Escape') s[1](false); } },
      R.cloneElement(p.children, { 'aria-describedby': id }),
      s[0] || p.open ? h('span', { role: 'tooltip', id: id, className: 'cn-tip' }, p.text) : null);
  }
  function Skeleton(p) {
    return h('span', { 'aria-hidden': 'true', className: cx('cn-skel', p.className), style: { width: p.width || '100%', height: p.height || 16, borderRadius: p.radius == null ? 8 : p.radius } });
  }

  window.Chatnow = { Button: Button, IconButton: IconButton, NavBar: NavBar, SectionHeading: SectionHeading, TextField: TextField, TextArea: TextArea,
    SelectRow: SelectRow, ToggleRow: ToggleRow, HelperText: HelperText, SearchPreview: SearchPreview, Toast: Toast, Dialog: Dialog, Tabs: Tabs,
    List: List, ListItem: ListItem, Avatar: Avatar, Badge: Badge, Slider: Slider, SegmentedControl: SegmentedControl, EmptyState: EmptyState, Icon: Icon,
    SearchField: SearchField, Checkbox: Checkbox, RadioGroup: RadioGroup, Stepper: Stepper, ProgressBar: ProgressBar, Menu: Menu, BottomSheet: BottomSheet, Tooltip: Tooltip, Skeleton: Skeleton };
})();
