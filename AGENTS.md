# AGENTS.md

## Repository scope

- This is an OpenWrt LuCI theme package, not a standalone web app. There is no local build, test, lint, or CI setup; `Makefile` includes `$(TOPDIR)/feeds/luci/luci.mk` and builds only inside an OpenWrt buildroot.
- `master` is the active port to the current LuCI **ucode template API**. The `openwrt-18.06` and `lede-17.01` branches use the legacy Lua/XHTML API; do not mix their patterns into `master`.
- Keep theme IDs and paths aligned across the package: `Makefile` (`luci-theme-xeye`, postrm removes `luci.themes.Xeye`), `root/etc/uci-defaults/30_luci-theme-xeye` (registers `Xeye` at `/luci-static/xeye`, removes legacy `LuciXEyE`), and `htdocs/luci-static/xeye/`.

## Architecture notes

- `ucode/template/themes/xeye/` contains the header/footer page chrome and sidebar shell. `sysauth.ut` reuses both with `blank_page: true`. `footer.ut` loads the sidebar renderer with `L.require('menu-xeye')` only on non-blank pages.
- `htdocs/luci-static/resources/menu-xeye.js` is a LuCI resource module using LuCI globals/require conventions (`baseclass`, `ui`, `E`, `_`, `L`). It builds the sidebar from `ui.menu.load()`, expands only the active path, and deliberately skips the `logout` menu node because the logout link is rendered by `header.ut`. It also inserts `<wbr>` hints in selected table cells via a `MutationObserver` and intercepts `#` links in `.cbi-filebrowser` in the capture phase to prevent page scrolling.
- `htdocs/luci-static/xeye/cascade.css` is a single hand-maintained stylesheet (about 2,300 lines). `docs/ui-requirements.md` records the exact expected styling and page-specific fixes; read it before changing CSS, JS, or templates.

## UI constraints

- The theme is desktop-only and intentionally fixed-width (`body` min-width `1280px`, viewport `width=1280`). Do not add responsive/mobile layouts or dark mode.
- Preserve the original XEye visual style. Prefer reusable structural CSS selectors; solve common LuCI widget issues in theme CSS instead of patching LuCI core, and avoid one-off page selectors unless unavoidable.
- `cascade.css` is deployed by copying it **verbatim** to the router at `/www/luci-static/xeye/cascade.css`. Do not minify, reformat, or repack it. Keep LF line endings, 4-space indentation, no tabs, and keep `git diff --check` clean.
- Keep `!important` usage minimal; `docs/ui-requirements.md` §11 tracks the current intentional uses and CSS cleanup expectations.
- Do not commit or create branches unless the user explicitly asks; commits are requested separately.
- After UI changes, verify in a **fresh login session** on the router (stale cookies can cause 403), checking dimensions/computed styles and screenshots. For CSS cleanup, compare before/after full-page screenshots and computed styles.
